import json
from datetime import datetime
from sqlalchemy import Column, String, Float, Integer, DateTime, Text, JSON
from app.database import Base

class AgentPolicyModel(Base):
    __tablename__ = "agent_policies"

    agent_id = Column(String, primary_key=True, index=True)
    agent_name = Column(String, nullable=False)
    description = Column(String, nullable=True)
    per_transaction_limit = Column(Float, nullable=False, default=100.0)
    daily_budget = Column(Float, nullable=False, default=500.0)
    monthly_budget = Column(Float, nullable=False, default=5000.0)
    merchant_allowlist = Column(JSON, nullable=False, default=list)
    merchant_denylist = Column(JSON, nullable=False, default=list)
    frequency_limit_count = Column(Integer, nullable=False, default=5)
    frequency_window_seconds = Column(Integer, nullable=False, default=60)
    risk_threshold = Column(Float, nullable=False, default=0.7)
    action_on_violation = Column(String, nullable=False, default="block") # block, flag_for_review, allow_with_warning
    risk_weights = Column(JSON, nullable=False, default=dict)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class TransactionAuditModel(Base):
    __tablename__ = "transaction_audits"

    id = Column(String, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    agent_id = Column(String, nullable=False, index=True)
    merchant_id = Column(String, nullable=False)
    merchant_name = Column(String, nullable=False)
    amount = Column(Float, nullable=False)
    currency = Column(String, nullable=False, default="USD")
    resource_requested = Column(String, nullable=True)
    decision = Column(String, nullable=False) # ALLOW, BLOCK, FLAG
    status_code = Column(Integer, nullable=False) # 200, 403, 202
    risk_score = Column(Float, nullable=False, default=0.0)
    reasons = Column(JSON, nullable=False, default=list)
    validator_details = Column(JSON, nullable=False, default=list)
    settlement_tx_hash = Column(String, nullable=True)
    scenario_tag = Column(String, nullable=True)

class BudgetLedgerModel(Base):
    __tablename__ = "budget_ledgers"

    agent_id = Column(String, primary_key=True, index=True)
    daily_spent = Column(Float, nullable=False, default=0.0)
    monthly_spent = Column(Float, nullable=False, default=0.0)
    last_daily_reset = Column(String, nullable=False) # YYYY-MM-DD
    last_monthly_reset = Column(String, nullable=False) # YYYY-MM
