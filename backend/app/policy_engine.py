import difflib
from datetime import datetime, timedelta
from typing import Tuple, List, Dict, Any
from sqlalchemy.orm import Session

from app.models import AgentPolicyModel, TransactionAuditModel, BudgetLedgerModel
from app.schemas import ValidatorResult, AuthorizationResponse

TRUSTED_MERCHANTS = [
    "amazon.com", "google.com", "openai.com", "anthropic.com", 
    "aws.amazon.com", "stripe.com", "github.com", "azure.microsoft.com", 
    "cloudflare.com", "datadoghq.com", "pinecone.io"
]

class PolicyEngine:
    """
    Modular Policy Engine for x402 AI Agent Payment Interception.
    Evaluates payments against configurable agent policies and heuristic risk models.
    """

    def __init__(self, db: Session):
        self.db = db

    def evaluate_payment(
        self,
        agent_id: str,
        merchant_id: str,
        merchant_name: str,
        amount: float,
        currency: str = "USD",
        resource_requested: str = None,
        scenario_tag: str = None
    ) -> Tuple[str, int, float, List[str], List[ValidatorResult]]:
        """
        Runs all validators and returns:
        (decision ["ALLOW", "BLOCK", "FLAG"], status_code [200, 403, 202], risk_score, reasons, validator_details)
        """
        # Fetch Policy
        policy = self.db.query(AgentPolicyModel).filter_by(agent_id=agent_id).first()
        if not policy:
            # Default fallback policy if agent not found
            policy = AgentPolicyModel(
                agent_id=agent_id,
                agent_name=f"Agent {agent_id}",
                per_transaction_limit=100.0,
                daily_budget=500.0,
                monthly_budget=5000.0,
                merchant_allowlist=[],
                merchant_denylist=[],
                frequency_limit_count=5,
                frequency_window_seconds=60,
                risk_threshold=0.70,
                action_on_violation="block",
                risk_weights={
                    "unseen_merchant": 0.25,
                    "historical_avg_multiplier": 0.30,
                    "burst_frequency": 0.25,
                    "typo_squatting": 0.40
                }
            )

        # Get or initialize Budget Ledger with lock/reset
        budget_ledger = self._get_updated_budget_ledger(agent_id, policy)

        validator_results: List[ValidatorResult] = []
        blocking_reasons: List[str] = []

        # 1. Transaction Limit Check
        passed_tx, reason_tx = self._check_transaction_limit(policy, amount)
        validator_results.append(ValidatorResult(
            validator_name="per_transaction_limit",
            passed=passed_tx,
            reason=reason_tx,
            risk_contribution=0.0
        ))
        if not passed_tx:
            blocking_reasons.append(reason_tx)

        # 2. Budget Remaining Check
        passed_budget, reason_budget = self._check_budget_remaining(policy, budget_ledger, amount)
        validator_results.append(ValidatorResult(
            validator_name="budget_remaining",
            passed=passed_budget,
            reason=reason_budget,
            risk_contribution=0.0
        ))
        if not passed_budget:
            blocking_reasons.append(reason_budget)

        # 3. Merchant Allowlist/Denylist Check
        passed_merchant, reason_merchant = self._check_merchant_allowlist(policy, merchant_name, merchant_id)
        validator_results.append(ValidatorResult(
            validator_name="merchant_access",
            passed=passed_merchant,
            reason=reason_merchant,
            risk_contribution=0.0
        ))
        if not passed_merchant:
            blocking_reasons.append(reason_merchant)

        # 4. Frequency Window Check
        passed_freq, reason_freq = self._check_frequency(policy, agent_id)
        validator_results.append(ValidatorResult(
            validator_name="frequency_limit",
            passed=passed_freq,
            reason=reason_freq,
            risk_contribution=0.0
        ))
        if not passed_freq:
            blocking_reasons.append(reason_freq)

        # 5. Risk Scoring Engine
        risk_score, risk_reasons, risk_contributions = self._calculate_risk_score(
            policy, agent_id, merchant_name, merchant_id, amount
        )
        passed_risk = risk_score < policy.risk_threshold
        reason_risk = f"Risk Score: {risk_score:.2f} (Threshold: {policy.risk_threshold:.2f}). " + "; ".join(risk_reasons)
        
        validator_results.append(ValidatorResult(
            validator_name="risk_scoring_engine",
            passed=passed_risk,
            reason=reason_risk,
            risk_contribution=risk_score
        ))

        # Aggregate Decision Determination
        has_hard_violations = not (passed_tx and passed_budget and passed_merchant and passed_freq)

        if has_hard_violations:
            decision = "BLOCK"
            status_code = 403
            reasons = blocking_reasons
        elif not passed_risk:
            # Action based on policy configuration for risk threshold violations
            reasons = [reason_risk] + risk_reasons
            if policy.action_on_violation == "block":
                decision = "BLOCK"
                status_code = 403
            elif policy.action_on_violation == "flag_for_review":
                decision = "FLAG"
                status_code = 202
            else: # allow_with_warning
                decision = "ALLOW"
                status_code = 200
        else:
            decision = "ALLOW"
            status_code = 200
            reasons = ["Payment satisfied all spend policies and risk requirements."]

        # If decision is ALLOW, update running budget spend in DB
        if decision == "ALLOW":
            budget_ledger.daily_spent += amount
            budget_ledger.monthly_spent += amount
            self.db.add(budget_ledger)
            self.db.commit()

        return decision, status_code, risk_score, reasons, validator_results

    # ------------------ Individual Validators ------------------ #

    def _check_transaction_limit(self, policy: AgentPolicyModel, amount: float) -> Tuple[bool, str]:
        if amount > policy.per_transaction_limit:
            return False, f"Amount ${amount:.2f} exceeds per-transaction limit of ${policy.per_transaction_limit:.2f}"
        return True, f"Amount ${amount:.2f} is within single transaction limit (${policy.per_transaction_limit:.2f})"

    def _check_budget_remaining(self, policy: AgentPolicyModel, ledger: BudgetLedgerModel, amount: float) -> Tuple[bool, str]:
        daily_rem = policy.daily_budget - ledger.daily_spent
        monthly_rem = policy.monthly_budget - ledger.monthly_spent

        if amount > daily_rem:
            return False, f"Amount ${amount:.2f} exceeds remaining daily budget of ${daily_rem:.2f} (Spent ${ledger.daily_spent:.2f} / ${policy.daily_budget:.2f})"
        if amount > monthly_rem:
            return False, f"Amount ${amount:.2f} exceeds remaining monthly budget of ${monthly_rem:.2f} (Spent ${ledger.monthly_spent:.2f} / ${policy.monthly_budget:.2f})"

        return True, f"Budget available (Daily remaining: ${daily_rem:.2f}, Monthly remaining: ${monthly_rem:.2f})"

    def _check_merchant_allowlist(self, policy: AgentPolicyModel, merchant_name: str, merchant_id: str) -> Tuple[bool, str]:
        m_name_lower = merchant_name.lower()
        m_id_lower = merchant_id.lower()

        # Check Denylist
        denylist = [d.lower() for d in (policy.merchant_denylist or [])]
        for d in denylist:
            if d in m_name_lower or d in m_id_lower:
                return False, f"Merchant '{merchant_name}' matches denylist rule '{d}'"

        # Check Allowlist (if non-empty)
        allowlist = [a.lower() for a in policy.merchant_allowlist if isinstance(a, str)] if policy.merchant_allowlist else []
        if allowlist:
            matched = any(a in m_name_lower or a in m_id_lower for a in allowlist)
            if not matched:
                return False, f"Merchant '{merchant_name}' is not in the allowed merchants list: {policy.merchant_allowlist}"

        return True, f"Merchant '{merchant_name}' is permitted"

    def _check_frequency(self, policy: AgentPolicyModel, agent_id: str) -> Tuple[bool, str]:
        window_start = datetime.utcnow() - timedelta(seconds=policy.frequency_window_seconds)
        
        recent_count = self.db.query(TransactionAuditModel).filter(
            TransactionAuditModel.agent_id == agent_id,
            TransactionAuditModel.timestamp >= window_start
        ).count()

        if recent_count >= policy.frequency_limit_count:
            return False, f"Frequency limit exceeded: {recent_count} transactions in last {policy.frequency_window_seconds}s (Max: {policy.frequency_limit_count})"

        return True, f"Frequency check passed ({recent_count}/{policy.frequency_limit_count} in {policy.frequency_window_seconds}s window)"

    def _calculate_risk_score(
        self, policy: AgentPolicyModel, agent_id: str, merchant_name: str, merchant_id: str, amount: float
    ) -> Tuple[float, List[str], Dict[str, float]]:
        weights = policy.risk_weights or {
            "unseen_merchant": 0.25,
            "historical_avg_multiplier": 0.30,
            "burst_frequency": 0.25,
            "typo_squatting": 0.40
        }

        risk_score = 0.0
        reasons = []
        contributions = {}

        # 1. Unseen Merchant Check
        past_tx = self.db.query(TransactionAuditModel).filter(
            TransactionAuditModel.agent_id == agent_id,
            (TransactionAuditModel.merchant_name == merchant_name) | (TransactionAuditModel.merchant_id == merchant_id)
        ).first()

        if not past_tx:
            w = weights.get("unseen_merchant", 0.25)
            risk_score += w
            reasons.append(f"Unseen merchant '{merchant_name}' for agent {agent_id} (+{w:.2f} risk)")
            contributions["unseen_merchant"] = w

        # 2. Historical Amount Ratio Check
        history_amounts = [
            tx.amount for tx in self.db.query(TransactionAuditModel.amount).filter(
                TransactionAuditModel.agent_id == agent_id,
                TransactionAuditModel.decision == "ALLOW"
            ).all()
        ]
        if history_amounts:
            avg_amount = sum(history_amounts) / len(history_amounts)
            if amount > (3.0 * avg_amount):
                w = weights.get("historical_avg_multiplier", 0.30)
                risk_score += w
                reasons.append(f"Transaction amount ${amount:.2f} is >3x agent average (${avg_amount:.2f}) (+{w:.2f} risk)")
                contributions["historical_avg_multiplier"] = w

        # 3. Burst Frequency Check (3+ tx in 15 seconds)
        burst_start = datetime.utcnow() - timedelta(seconds=15)
        burst_count = self.db.query(TransactionAuditModel).filter(
            TransactionAuditModel.agent_id == agent_id,
            TransactionAuditModel.timestamp >= burst_start
        ).count()

        if burst_count >= 3:
            w = weights.get("burst_frequency", 0.25)
            risk_score += w
            reasons.append(f"High burst frequency: {burst_count} requests in 15s (+{w:.2f} risk)")
            contributions["burst_frequency"] = w

        # 4. Typo-Squatting Detection
        typo_detected, mimic_target = self._detect_typo_squatting(merchant_name)
        if typo_detected:
            w = weights.get("typo_squatting", 0.40)
            risk_score += w
            reasons.append(f"Possible typo-squatted domain: '{merchant_name}' closely resembles trusted merchant '{mimic_target}' (+{w:.2f} risk)")
            contributions["typo_squatting"] = w

        capped_risk_score = min(round(risk_score, 2), 1.0)
        return capped_risk_score, reasons, contributions

    def _detect_typo_squatting(self, merchant_name: str) -> Tuple[bool, str]:
        m_clean = merchant_name.lower().strip()
        
        # Normalize simple typos e.g. "arnazon" -> "amazon", "g00gle" -> "google"
        normalized_test = m_clean.replace("rn", "m").replace("00", "oo").replace("1", "i")

        for trusted in TRUSTED_MERCHANTS:
            trusted_clean = trusted.lower()
            
            # If exact match, it is NOT typo-squatted
            if m_clean == trusted_clean:
                return False, ""
            
            # If normalized matches exact trusted, it's a typo!
            if normalized_test == trusted_clean or normalized_test.split('.')[0] == trusted_clean.split('.')[0]:
                return True, trusted

            # Compare similarity ratio
            ratio = difflib.SequenceMatcher(None, m_clean, trusted_clean).ratio()
            # High similarity (0.75 - 0.98) indicates potential typo-squatting
            if 0.75 <= ratio < 1.0:
                return True, trusted

        return False, ""

    def _get_updated_budget_ledger(self, agent_id: str, policy: AgentPolicyModel) -> BudgetLedgerModel:
        today_str = datetime.utcnow().strftime("%Y-%m-%d")
        month_str = datetime.utcnow().strftime("%Y-%m")

        ledger = self.db.query(BudgetLedgerModel).filter_by(agent_id=agent_id).first()
        if not ledger:
            ledger = BudgetLedgerModel(
                agent_id=agent_id,
                daily_spent=0.0,
                monthly_spent=0.0,
                last_daily_reset=today_str,
                last_monthly_reset=month_str
            )
            self.db.add(ledger)
            self.db.commit()
            self.db.refresh(ledger)

        # Reset daily if date changed
        if ledger.last_daily_reset != today_str:
            ledger.daily_spent = 0.0
            ledger.last_daily_reset = today_str

        # Reset monthly if month changed
        if ledger.last_monthly_reset != month_str:
            ledger.monthly_spent = 0.0
            ledger.last_monthly_reset = month_str

        self.db.add(ledger)
        self.db.commit()
        return ledger
