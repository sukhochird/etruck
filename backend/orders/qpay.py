"""Minimal QPay merchant API v2 client (auth, invoice, payment check)."""
import base64
import json
import time
import urllib.error
import urllib.request

from django.conf import settings


class QPayError(Exception):
    pass


_token_cache = {"token": None, "expires_at": 0}


def is_configured():
    return bool(settings.QPAY_USERNAME and settings.QPAY_PASSWORD and settings.QPAY_INVOICE_CODE)


def _request(method, path, data=None, headers=None):
    url = settings.QPAY_BASE_URL.rstrip("/") + path
    body = json.dumps(data).encode() if data is not None else None
    req = urllib.request.Request(url, data=body, method=method)
    req.add_header("Content-Type", "application/json")
    for k, v in (headers or {}).items():
        req.add_header(k, v)
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return json.loads(resp.read().decode() or "{}")
    except urllib.error.HTTPError as exc:
        raise QPayError(f"QPay {exc.code}: {exc.read().decode(errors='replace')}") from exc
    except urllib.error.URLError as exc:
        raise QPayError(f"QPay холбогдсонгүй: {exc.reason}") from exc


def _token():
    if _token_cache["token"] and _token_cache["expires_at"] > time.time() + 60:
        return _token_cache["token"]
    creds = base64.b64encode(f"{settings.QPAY_USERNAME}:{settings.QPAY_PASSWORD}".encode()).decode()
    data = _request("POST", "/v2/auth/token", headers={"Authorization": f"Basic {creds}"})
    _token_cache["token"] = data["access_token"]
    _token_cache["expires_at"] = data.get("expires_in", time.time() + 3600)
    return _token_cache["token"]


def _auth():
    return {"Authorization": f"Bearer {_token()}"}


def create_invoice(order):
    if not is_configured():
        raise QPayError("QPay тохиргоо хийгдээгүй байна.")
    callback = f"{settings.BACKEND_PUBLIC_URL.rstrip('/')}/api/payments/qpay/callback/?order={order.token}"
    return _request(
        "POST",
        "/v2/invoice",
        {
            "invoice_code": settings.QPAY_INVOICE_CODE,
            "sender_invoice_no": order.number,
            "invoice_receiver_code": order.phone,
            "invoice_description": f"Etruck захиалга {order.number}",
            "amount": int(order.total),
            "callback_url": callback,
        },
        _auth(),
    )


def is_invoice_paid(invoice_id, amount):
    data = _request(
        "POST",
        "/v2/payment/check",
        {
            "object_type": "INVOICE",
            "object_id": invoice_id,
            "offset": {"page_number": 1, "page_limit": 100},
        },
        _auth(),
    )
    paid = sum(
        float(row.get("payment_amount", 0))
        for row in data.get("rows", [])
        if row.get("payment_status") == "PAID"
    )
    return paid >= float(amount)
