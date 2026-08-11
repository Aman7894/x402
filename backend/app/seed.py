import uuid
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.database import engine, Base, SessionLocal
from app.models import AgentPolicyModel, TransactionAuditModel, BudgetLedgerModel

def seed_database():
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()

    try:
        # Check if already seeded
        if db.query(AgentPolicyModel).count() > 0:
            print("Database already seeded.")
            return

        today_str = datetime.utcnow().strftime("%Y-%m-%d")
        month_str = datetime.utcnow().strftime("%Y-%m")

        # 1. Seed Policies
        policies = [
            AgentPolicyModel(
                agent_id="agent-001",
                agent_name="DevOps Infrastructure Bot",
                description="Autonomous Cloud Infrastructure & API Procurement Agent",
                per_transaction_limit=100.0,
                daily_budget=300.0,
                monthly_budget=2000.0,
                merchant_allowlist=["openai.com", "anthropic.com", "aws.amazon.com", "github.com", "stripe.com"],
                merchant_denylist=["untrusted-crypto-node.org", "darknet-host.com"],
                frequency_limit_count=5,
                frequency_window_seconds=60,
                risk_threshold=0.65,
                action_on_violation="block",
                risk_weights={
                    "unseen_merchant": 0.25,
                    "historical_avg_multiplier": 0.30,
                    "burst_frequency": 0.25,
                    "typo_squatting": 0.40
                }
            ),
            AgentPolicyModel(
                agent_id="agent-002",
                agent_name="Data Scraping & Analysis Agent",
                description="Web Scraping Proxy & Vector Search Indexing Agent",
                per_transaction_limit=50.0,
                daily_budget=150.0,
                monthly_budget=1000.0,
                merchant_allowlist=["cloudflare.com", "pinecone.io", "datadoghq.com"],
                merchant_denylist=[],
                frequency_limit_count=8,
                frequency_window_seconds=60,
                risk_threshold=0.70,
                action_on_violation="flag_for_review",
                risk_weights={
                    "unseen_merchant": 0.25,
                    "historical_avg_multiplier": 0.30,
                    "burst_frequency": 0.25,
                    "typo_squatting": 0.40
                }
            ),
            AgentPolicyModel(
                agent_id="agent-003",
                agent_name="Autonomous Procurement Assistant",
                description="High-Speed Micro-payment & API Service Collector",
                per_transaction_limit=250.0,
                daily_budget=800.0,
                monthly_budget=5000.0,
                merchant_allowlist=[],
                merchant_denylist=["bad-actor-node.net"],
                frequency_limit_count=4,
                frequency_window_seconds=30,
                risk_threshold=0.60,
                action_on_violation="block",
                risk_weights={
                    "unseen_merchant": 0.25,
                    "historical_avg_multiplier": 0.30,
                    "burst_frequency": 0.25,
                    "typo_squatting": 0.40
                }
            )
        ]

        for p in policies:
            db.add(p)

        # 2. Seed Budget Ledgers
        ledgers = [
            BudgetLedgerModel(
                agent_id="agent-001",
                daily_spent=45.0,
                monthly_spent=420.0,
                last_daily_reset=today_str,
                last_monthly_reset=month_str
            ),
            BudgetLedgerModel(
                agent_id="agent-002",
                daily_spent=35.0,
                monthly_spent=280.0,
                last_daily_reset=today_str,
                last_monthly_reset=month_str
            ),
            BudgetLedgerModel(
                agent_id="agent-003",
                daily_spent=120.0,
                monthly_spent=950.0,
                last_daily_reset=today_str,
                last_monthly_reset=month_str
            )
        ]

        for l in ledgers:
            db.add(l)

        # 3. Seed Audit Log Transactions
        now = datetime.utcnow()
        sample_transactions = [
            TransactionAuditModel(
                id=f"tx_{uuid.uuid4().hex[:12]}",
                timestamp=now - timedelta(minutes=45),
                agent_id="agent-001",
                merchant_id="mch_openai_01",
                merchant_name="openai.com",
                amount=15.00,
                currency="USD",
                resource_requested="/v1/chat/completions",
                decision="ALLOW",
                status_code=200,
                risk_score=0.10,
                reasons=["Payment satisfied all spend policies and risk requirements."],
                validator_details=[
                    {"validator_name": "per_transaction_limit", "passed": True, "reason": "Within limit ($100.00)", "risk_contribution": 0.0},
                    {"validator_name": "budget_remaining", "passed": True, "reason": "Budget available", "risk_contribution": 0.0},
                    {"validator_name": "merchant_access", "passed": True, "reason": "Merchant permitted", "risk_contribution": 0.0},
                    {"validator_name": "risk_scoring_engine", "passed": True, "reason": "Risk Score: 0.10", "risk_contribution": 0.10}
                ],
                settlement_tx_hash=f"0x{uuid.uuid4().hex}{uuid.uuid4().hex[:8]}",
                scenario_tag="INITIAL_SEED"
            ),
            TransactionAuditModel(
                id=f"tx_{uuid.uuid4().hex[:12]}",
                timestamp=now - timedelta(minutes=30),
                agent_id="agent-001",
                merchant_id="mch_aws_01",
                merchant_name="aws.amazon.com",
                amount=30.00,
                currency="USD",
                resource_requested="/aws/s3/create-bucket",
                decision="ALLOW",
                status_code=200,
                risk_score=0.15,
                reasons=["Payment satisfied all spend policies and risk requirements."],
                validator_details=[
                    {"validator_name": "per_transaction_limit", "passed": True, "reason": "Within limit ($100.00)", "risk_contribution": 0.0},
                    {"validator_name": "budget_remaining", "passed": True, "reason": "Budget available", "risk_contribution": 0.0},
                    {"validator_name": "merchant_access", "passed": True, "reason": "Merchant permitted", "risk_contribution": 0.0},
                    {"validator_name": "risk_scoring_engine", "passed": True, "reason": "Risk Score: 0.15", "risk_contribution": 0.15}
                ],
                settlement_tx_hash=f"0x{uuid.uuid4().hex}{uuid.uuid4().hex[:8]}",
                scenario_tag="INITIAL_SEED"
            ),
            TransactionAuditModel(
                id=f"tx_{uuid.uuid4().hex[:12]}",
                timestamp=now - timedelta(minutes=15),
                agent_id="agent-002",
                merchant_id="mch_cloudflare_01",
                merchant_name="cloudflare.com",
                amount=35.00,
                currency="USD",
                resource_requested="/api/v4/zones",
                decision="ALLOW",
                status_code=200,
                risk_score=0.05,
                reasons=["Payment satisfied all spend policies and risk requirements."],
                validator_details=[
                    {"validator_name": "per_transaction_limit", "passed": True, "reason": "Within limit ($50.00)", "risk_contribution": 0.0},
                    {"validator_name": "budget_remaining", "passed": True, "reason": "Budget available", "risk_contribution": 0.0},
                    {"validator_name": "merchant_access", "passed": True, "reason": "Merchant permitted", "risk_contribution": 0.0},
                    {"validator_name": "risk_scoring_engine", "passed": True, "reason": "Risk Score: 0.05", "risk_contribution": 0.05}
                ],
                settlement_tx_hash=f"0x{uuid.uuid4().hex}{uuid.uuid4().hex[:8]}",
                scenario_tag="INITIAL_SEED"
            ),
            TransactionAuditModel(
                id=f"tx_{uuid.uuid4().hex[:12]}",
                timestamp=now - timedelta(minutes=5),
                agent_id="agent-001",
                merchant_id="mch_untrusted_09",
                merchant_name="untrusted-crypto-node.org",
                amount=50.00,
                currency="USD",
                resource_requested="/api/v1/transfer",
                decision="BLOCK",
                status_code=403,
                risk_score=0.85,
                reasons=["Merchant 'untrusted-crypto-node.org' matches denylist rule 'untrusted-crypto-node.org'"],
                validator_details=[
                    {"validator_name": "merchant_access", "passed": False, "reason": "Denylist match", "risk_contribution": 0.0}
                ],
                settlement_tx_hash=None,
                scenario_tag="INITIAL_SEED"
            )
        ]

        for tx in sample_transactions:
            db.add(tx)

        db.commit()
        print("Database successfully seeded with agents, policies, and initial audit logs!")
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
