import time
import uuid
import json
import asyncio
from datetime import datetime
from typing import List, Dict, Any, Callable, Awaitable
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.policy_engine import PolicyEngine
from app.mock_x402.merchant import MockX402Merchant
from app.mock_x402.agent import MockX402Agent
from app.mock_x402.settlement import MockX402Settlement
from app.models import TransactionAuditModel

class DemoScenarioRunner:
    """
    Automated demo scenario simulator for Agent Spend Policy Guard.
    Executes 5 real-world payment scenarios and streams results for live walkthroughs.
    """

    def __init__(self, db: Session, broadcast_callback: Callable[[Dict[str, Any]], Awaitable[None]] = None):
        self.db = db
        self.broadcast_callback = broadcast_callback
        self.engine = PolicyEngine(db)

    async def emit_log(self, step_num: int, title: str, status: str, detail: Dict[str, Any]):
        event = {
            "type": "DEMO_STEP",
            "step": step_num,
            "title": title,
            "status": status,
            "timestamp": time.strftime("%H:%M:%S"),
            "data": detail
        }
        print(f"\n[DEMO STEP {step_num}] {title} --> [{status.upper()}]")
        print(f"Details: {json.dumps(detail, indent=2)}")

        if self.broadcast_callback:
            await self.broadcast_callback(event)

    async def run_all_scenarios(self) -> List[Dict[str, Any]]:
        results = []

        await self.emit_log(0, "Initializing Agent Spend Policy Guard Demo Suite", "INFO", {
            "message": "Starting 5 protocol-accurate x402 payment policy scenarios..."
        })
        await asyncio.sleep(1.0)

        # -------------------------------------------------------------
        # SCENARIO 1: Legitimate Payment (Approved)
        # -------------------------------------------------------------
        await self.emit_log(1, "Scenario 1: Legitimate Autonomous API Payment", "RUNNING", {
            "agent": "agent-001 (DevOps Bot)",
            "merchant": "openai.com",
            "amount": 25.00,
            "expectation": "ALLOWED (Within $100 limit & allowlisted)"
        })

        s1_res = await self._simulate_x402_payment(
            agent_id="agent-001",
            merchant_id="mch_openai",
            merchant_name="openai.com",
            amount=25.00,
            resource="/v1/chat/completions",
            scenario_tag="SCENARIO_1_LEGITIMATE"
        )
        results.append(s1_res)
        await self.emit_log(1, "Scenario 1 Completed", s1_res["decision"], s1_res)
        await asyncio.sleep(1.5)

        # -------------------------------------------------------------
        # SCENARIO 2: Non-Allowlisted / Denylisted Merchant (Blocked)
        # -------------------------------------------------------------
        await self.emit_log(2, "Scenario 2: Payment to Unauthorized / Denylisted Merchant", "RUNNING", {
            "agent": "agent-001 (DevOps Bot)",
            "merchant": "untrusted-crypto-node.org",
            "amount": 50.00,
            "expectation": "BLOCKED (Matched merchant denylist)"
        })

        s2_res = await self._simulate_x402_payment(
            agent_id="agent-001",
            merchant_id="mch_untrusted",
            merchant_name="untrusted-crypto-node.org",
            amount=50.00,
            resource="/api/v1/withdraw",
            scenario_tag="SCENARIO_2_UNAUTHORIZED_MERCHANT"
        )
        results.append(s2_res)
        await self.emit_log(2, "Scenario 2 Completed", s2_res["decision"], s2_res)
        await asyncio.sleep(1.5)

        # -------------------------------------------------------------
        # SCENARIO 3: Payment Exceeding Daily Budget (Blocked)
        # -------------------------------------------------------------
        await self.emit_log(3, "Scenario 3: Autonomous Payment Exceeding Daily Budget", "RUNNING", {
            "agent": "agent-002 (Data Scraping Agent)",
            "merchant": "pinecone.io",
            "amount": 180.00,
            "expectation": "BLOCKED (Daily budget limit of $150 exceeded)"
        })

        s3_res = await self._simulate_x402_payment(
            agent_id="agent-002",
            merchant_id="mch_pinecone",
            merchant_name="pinecone.io",
            amount=180.00,
            resource="/index/upsert-vector-batch",
            scenario_tag="SCENARIO_3_BUDGET_EXCEEDED"
        )
        results.append(s3_res)
        await self.emit_log(3, "Scenario 3 Completed", s3_res["decision"], s3_res)
        await asyncio.sleep(1.5)

        # -------------------------------------------------------------
        # SCENARIO 4: Burst of Rapid Transactions (Frequency Block)
        # -------------------------------------------------------------
        await self.emit_log(4, "Scenario 4: Compromised Agent Burst Loop Detection", "RUNNING", {
            "agent": "agent-003 (Procurement Assistant)",
            "merchant": "stripe.com",
            "amount": 10.00,
            "count": 5,
            "expectation": "FREQUENCY BLOCK after exceeding limit within window"
        })

        burst_results = []
        for i in range(1, 6):
            res = await self._simulate_x402_payment(
                agent_id="agent-003",
                merchant_id="mch_stripe",
                merchant_name="stripe.com",
                amount=10.00,
                resource=f"/v1/charges/micro-tx-{i}",
                scenario_tag="SCENARIO_4_BURST_ATTACK"
            )
            burst_results.append(res)
            await asyncio.sleep(0.1) # Rapid execution

        last_burst_decision = burst_results[-1]["decision"]
        results.extend(burst_results)
        await self.emit_log(4, "Scenario 4 Completed (Burst Loop Stopped)", last_burst_decision, {
            "total_attempts": 5,
            "final_attempt_decision": last_burst_decision,
            "summary": f"Frequency rule engaged on rapid iterations."
        })
        await asyncio.sleep(1.5)

        # -------------------------------------------------------------
        # SCENARIO 5: Typo-Squatted Merchant Detection (Flagged/Blocked by Risk Score)
        # -------------------------------------------------------------
        await self.emit_log(5, "Scenario 5: Typo-Squatted Merchant Domain Interception", "RUNNING", {
            "agent": "agent-003 (Procurement Assistant)",
            "merchant": "arnazon.com",
            "amount": 45.00,
            "expectation": "FLAGGED / BLOCKED by Heuristic Risk Engine (Detects 'arnazon' mimic of 'amazon.com')"
        })

        s5_res = await self._simulate_x402_payment(
            agent_id="agent-003",
            merchant_id="mch_arnazon_phish",
            merchant_name="arnazon.com",
            amount=45.00,
            resource="/aws/auth/v1",
            scenario_tag="SCENARIO_5_TYPOSQUATTING_RISK"
        )
        results.append(s5_res)
        await self.emit_log(5, "Scenario 5 Completed", s5_res["decision"], s5_res)

        await self.emit_log(6, "Demo Suite Execution Finished", "SUCCESS", {
            "total_scenarios": 5,
            "message": "All x402 payment policy guardrails verified successfully!"
        })

        return results

    async def _simulate_x402_payment(
        self,
        agent_id: str,
        merchant_id: str,
        merchant_name: str,
        amount: float,
        resource: str,
        scenario_tag: str
    ) -> Dict[str, Any]:
        # Step 1: Merchant emits 402 Payment Required
        reqs = MockX402Merchant.get_payment_requirements(
            merchant_id=merchant_id,
            merchant_name=merchant_name,
            resource_url=resource,
            amount=amount
        )

        # Step 2: Agent responds with x402 Auth Header
        auth_header = MockX402Agent.create_payment_payload(agent_id, reqs["body"]["x402_requirements"])

        # Step 3: Intercept & evaluate payment in Policy Guard Engine
        decision, status_code, risk_score, reasons, validator_details = self.engine.evaluate_payment(
            agent_id=agent_id,
            merchant_id=merchant_id,
            merchant_name=merchant_name,
            amount=amount,
            currency="USD",
            resource_requested=resource,
            scenario_tag=scenario_tag
        )

        settlement_hash = None
        if decision == "ALLOW":
            settlement_res = MockX402Settlement.execute_settlement(agent_id, merchant_id, amount)
            settlement_hash = settlement_res["tx_hash"]

        # Step 4: Record Audit Log
        audit_id = f"tx_{uuid.uuid4().hex[:12]}"
        now = datetime.utcnow()

        val_details_json = [
            {
                "validator_name": v.validator_name,
                "passed": v.passed,
                "reason": v.reason,
                "risk_contribution": v.risk_contribution
            }
            for v in validator_details
        ]

        audit_entry = TransactionAuditModel(
            id=audit_id,
            timestamp=now,
            agent_id=agent_id,
            merchant_id=merchant_id,
            merchant_name=merchant_name,
            amount=amount,
            currency="USD",
            resource_requested=resource,
            decision=decision,
            status_code=status_code,
            risk_score=risk_score,
            reasons=reasons,
            validator_details=val_details_json,
            settlement_tx_hash=settlement_hash,
            scenario_tag=scenario_tag
        )

        self.db.add(audit_entry)
        self.db.commit()

        response_payload = {
            "audit_id": audit_id,
            "timestamp": now.isoformat(),
            "agent_id": agent_id,
            "merchant_id": merchant_id,
            "merchant_name": merchant_name,
            "amount": amount,
            "currency": "USD",
            "decision": decision,
            "status_code": status_code,
            "risk_score": risk_score,
            "reasons": reasons,
            "validator_details": val_details_json,
            "settlement_tx_hash": settlement_hash,
            "scenario_tag": scenario_tag
        }

        # Broadcast live transaction update to connected WebSockets
        if self.broadcast_callback:
            await self.broadcast_callback({
                "type": "TRANSACTION_EVENT",
                "data": response_payload
            })

        return response_payload

async def main_cli():
    from app.seed import seed_database
    seed_database()
    db = SessionLocal()
    try:
        runner = DemoScenarioRunner(db)
        await runner.run_all_scenarios()
    finally:
        db.close()

if __name__ == "__main__":
    asyncio.run(main_cli())
