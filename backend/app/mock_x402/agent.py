import time
import uuid
import json
from typing import Dict, Any

class MockX402Agent:
    """
    Simulates an autonomous AI Agent generating x402 payment authorization headers.
    """
    @staticmethod
    def create_payment_payload(
        agent_id: str,
        payment_requirements: Dict[str, Any]
    ) -> Dict[str, Any]:
        nonce = uuid.uuid4().hex[:16]
        timestamp = int(time.time())
        amount = payment_requirements.get("amount", 0.0)
        merchant_id = payment_requirements.get("merchant_id", "unknown")
        payment_id = payment_requirements.get("payment_id", f"payreq_{uuid.uuid4().hex[:8]}")

        payload = {
            "protocol": "x402",
            "version": "1.0",
            "agent_id": agent_id,
            "payment_id": payment_id,
            "merchant_id": merchant_id,
            "amount": amount,
            "currency": payment_requirements.get("currency", "USD"),
            "nonce": nonce,
            "timestamp": timestamp,
            "agent_signature": f"0xsig_{uuid.uuid4().hex[:32]}"
        }

        return {
            "X-Payment-Authorization": json.dumps(payload),
            "payload": payload
        }
