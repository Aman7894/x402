from typing import List, Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict

class RiskWeightsSchema(BaseModel):
    unseen_merchant: float = Field(default=0.25, description="Weight for merchant not seen in agent's history")
    historical_avg_multiplier: float = Field(default=0.30, description="Weight for amount > 3x historical avg")
    burst_frequency: float = Field(default=0.25, description="Weight for high transaction burst frequency")
    typo_squatting: float = Field(default=0.40, description="Weight for suspicious domain typo-squatting")

    model_config = ConfigDict(from_attributes=True)

class AgentPolicySchema(BaseModel):
    agent_id: str
    agent_name: str
    description: Optional[str] = None
    per_transaction_limit: float = 100.0
    daily_budget: float = 500.0
    monthly_budget: float = 5000.0
    merchant_allowlist: List[str] = Field(default_factory=list)
    merchant_denylist: List[str] = Field(default_factory=list)
    frequency_limit_count: int = 5
    frequency_window_seconds: int = 60
    risk_threshold: float = 0.70
    action_on_violation: str = "block" # block, flag_for_review, allow_with_warning
    risk_weights: Dict[str, float] = Field(default_factory=lambda: {
        "unseen_merchant": 0.25,
        "historical_avg_multiplier": 0.30,
        "burst_frequency": 0.25,
        "typo_squatting": 0.40
    })
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

class AgentPolicyUpdateSchema(BaseModel):
    agent_name: Optional[str] = None
    description: Optional[str] = None
    per_transaction_limit: Optional[float] = None
    daily_budget: Optional[float] = None
    monthly_budget: Optional[float] = None
    merchant_allowlist: Optional[List[str]] = None
    merchant_denylist: Optional[List[str]] = None
    frequency_limit_count: Optional[int] = None
    frequency_window_seconds: Optional[int] = None
    risk_threshold: Optional[float] = None
    action_on_violation: Optional[str] = None
    risk_weights: Optional[Dict[str, float]] = None

class PaymentAuthorizeRequest(BaseModel):
    agent_id: str
    merchant_id: str
    merchant_name: str
    amount: float
    currency: str = "USD"
    resource_requested: Optional[str] = "/api/v1/resource"
    x402_header_payload: Optional[Dict[str, Any]] = None

class ValidatorResult(BaseModel):
    validator_name: str
    passed: bool
    reason: str
    risk_contribution: float = 0.0

class AuthorizationResponse(BaseModel):
    audit_id: str
    timestamp: str
    agent_id: str
    merchant_id: str
    merchant_name: str
    amount: float
    currency: str
    decision: str # ALLOW, BLOCK, FLAG
    status_code: int # 200, 403, 202
    risk_score: float
    reasons: List[str]
    validator_details: List[ValidatorResult]
    settlement_tx_hash: Optional[str] = None
    scenario_tag: Optional[str] = None

class BudgetStatusResponse(BaseModel):
    agent_id: str
    daily_budget: float
    daily_spent: float
    daily_remaining: float
    monthly_budget: float
    monthly_spent: float
    monthly_remaining: float
    percentage_daily_used: float
    percentage_monthly_used: float

class TransactionListResponse(BaseModel):
    total: int
    page: int
    limit: int
    items: List[AuthorizationResponse]
