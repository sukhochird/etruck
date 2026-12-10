from django.urls import path

from . import views

urlpatterns = [
    path("payment-info/", views.payment_info),
    path("orders/", views.create_order),
    path("orders/<uuid:token>/", views.order_detail),
    path("orders/<uuid:token>/check-payment/", views.check_payment),
    path("payments/qpay/callback/", views.qpay_callback),
]
