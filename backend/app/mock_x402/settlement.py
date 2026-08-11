import uuid
import time
from typing import Dict, Any

class MockX402Settlement:
    """
    Simulates x402 payment settlement network execution.
    Generates realistic settlement receipts, transaction hashes, and block confirmations.
    """
    @staticmethod
    def execute_settlement(
        agent_id: str,
        merchant_id: str,
        amount: float,
        currency: str = "USD"
    ) -> Dict[str, Any]:
        tx_hash = f"0x{uuid.uuid4().hex}{uuid.uuid4().hex[:8]}"
        block_number = 18459200 + int(time.time() % 10000)

        return {
            "status": "SETTLED",
            "tx_hash": tx_hash,
            "block_number": block_number,
            "agent_id": agent_id,
            "merchant_id": merchant_id,
            "amount": amount,
            "currency": currency,
            "settled_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            "network": "base-sepolia",
            "receipt_header": f"x402-receipt:{tx_hash}:{amount}:{currency}"
        }
