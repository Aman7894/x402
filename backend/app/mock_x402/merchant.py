import uuid
from typing import Dict, Any

class MockX402Merchant:
    """
    Simulates a merchant resource server enforcing the x402 payment protocol.
    Returns HTTP 402 with structured payment requirements header and payload.
    """
    @staticmethod
    def get_payment_requirements(
        merchant_id: str,
        merchant_name: str,
        resource_url: str,
        amount: float,
        currency: str = "USD"
    ) -> Dict[str, Any]:
        payment_id = f"payreq_{uuid.uuid4().hex[:12]}"
        merchant_address = f"0x{uuid.uuid4().hex[:40]}"

        header_payload = {
            "version": "x402/v1.0",
            "payment_id": payment_id,
            "merchant_id": merchant_id,
            "merchant_name": merchant_name,
            "merchant_address": merchant_address,
            "resource_url": resource_url,
            "amount": amount,
            "currency": currency,
            "accepted_methods": ["x402-usdc", "x402-instant"],
            "network": "base-sepolia",
            "expires_in_seconds": 300
        }

        return {
            "status": 402,
            "headers": {
                "WWW-Authenticate": 'x402 realm="Agent Paid Resource"',
                "X-Payment-Required": json_dumps_safe(header_payload)
            },
            "body": {
                "error": "Payment Required",
                "message": f"Accessing {resource_url} requires an autonomous payment of {amount} {currency}.",
                "x402_requirements": header_payload
            }
        }

def json_dumps_safe(obj: Any) -> str:
    import json
    return json.dumps(obj)
