import logging

from django.conf import settings
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from . import qpay
from .models import Order
from .serializers import OrderCreateSerializer, OrderSerializer

logger = logging.getLogger(__name__)


@api_view(["GET"])
def payment_info(request):
    methods = [{"code": Order.PaymentMethod.BANK_TRANSFER, "label": Order.PaymentMethod.BANK_TRANSFER.label}]
    if qpay.is_configured() or settings.DEBUG:
        methods.insert(0, {"code": Order.PaymentMethod.QPAY, "label": Order.PaymentMethod.QPAY.label})
    return Response({
        "methods": methods,
        "qpay_configured": qpay.is_configured(),
        "bank": settings.BANK_TRANSFER_INFO,
    })


@api_view(["POST"])
def create_order(request):
    serializer = OrderCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    if serializer.validated_data["payment_method"] == Order.PaymentMethod.QPAY and not (
        qpay.is_configured() or settings.DEBUG
    ):
        return Response({"payment_method": ["QPay одоогоор боломжгүй."]}, status=400)
    order = serializer.save()

    if order.payment_method == Order.PaymentMethod.QPAY:
        if qpay.is_configured():
            try:
                invoice = qpay.create_invoice(order)
                order.qpay_invoice_id = invoice.get("invoice_id", "")
                order.qpay_qr_text = invoice.get("qr_text", "")
                order.qpay_qr_image = invoice.get("qr_image", "")
                order.qpay_urls = invoice.get("urls", [])
                order.save(update_fields=["qpay_invoice_id", "qpay_qr_text", "qpay_qr_image", "qpay_urls"])
            except qpay.QPayError:
                logger.exception("QPay invoice failed for %s", order.number)
        else:
            logger.warning("QPay not configured (DEBUG): order %s has no invoice", order.number)

    return Response(_order_payload(order), status=status.HTTP_201_CREATED)


@api_view(["GET"])
def order_detail(request, token):
    order = get_object_or_404(Order.objects.prefetch_related("items__product"), token=token)
    return Response(_order_payload(order))


@api_view(["POST"])
def check_payment(request, token):
    order = get_object_or_404(Order, token=token)
    _refresh_qpay_status(order)
    return Response(_order_payload(order))


@api_view(["GET", "POST"])
def qpay_callback(request):
    """QPay calls this when paid. We never trust it blindly: we re-check with QPay."""
    token = request.query_params.get("order")
    order = Order.objects.filter(token=token).first() if token else None
    if order:
        _refresh_qpay_status(order)
    return Response({"ok": True})


def _refresh_qpay_status(order):
    if (
        order.payment_method == Order.PaymentMethod.QPAY
        and order.payment_status == Order.PaymentStatus.PENDING
        and order.qpay_invoice_id
        and qpay.is_configured()
    ):
        try:
            if qpay.is_invoice_paid(order.qpay_invoice_id, order.total):
                order.mark_paid()
        except qpay.QPayError:
            logger.exception("QPay check failed for %s", order.number)


def _order_payload(order):
    data = OrderSerializer(order).data
    if order.payment_method == Order.PaymentMethod.BANK_TRANSFER:
        data["bank"] = {**settings.BANK_TRANSFER_INFO, "reference": order.number}
    return data
