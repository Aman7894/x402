import uuid
import json
import asyncio
from datetime import datetime
from typing import List, Optional, Dict, Any
from fastapi import FastAPI, Depends, HTTPException, Query, WebSocket, WebSocketDisconnect, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.database import engine, Base, get_db, SessionLocal
from app.models import AgentPolicyModel, TransactionAuditModel, BudgetLedgerModel
from app.schemas import (
    AgentPolicySchema, AgentPolicyUpdateSchema, PaymentAuthorizeRequest,
    AuthorizationResponse, BudgetStatusResponse, TransactionListResponse
)
from app.policy_engine import PolicyEngine
from app.mock_x402.settlement import MockX402Settlement
from app.seed import seed_database
from app.demo_runner import DemoScenarioRunner

# Initialize database schema and seed data
Base.metadata.create_all(bind=engine)
seed_database()

app = FastAPI(
    title="Agent Spend Policy Guard API",
    description="x402 Protocol Policy-Enforcement Middleware for AI Agent Payments",
    version="1.0.0"
)

import os
from fastapi.staticfiles import StaticFiles

# Enable CORS for frontend dashboard
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ----------------- Static Frontend Mount ----------------- #
FRONTEND_DIST = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "dist"))

# ----------------- WebSocket Connection Manager ----------------- #

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: Dict[str, Any]):
        for connection in list(self.active_connections):
            try:
                await connection.send_json(message)
            except Exception:
                self.disconnect(connection)

manager = ConnectionManager()

# ----------------- REST Endpoints ----------------- #

@app.get("/")
def read_root():
    return {
        "system": "Agent Spend Policy Guard",
        "status": "ONLINE",
        "protocol": "x402 HTTP Payment Interceptor",
        "timestamp": datetime.utcnow().isoformat()
    }

@app.post("/payment/authorize", response_model=AuthorizationResponse)
async def authorize_payment(
    req: PaymentAuthorizeRequest,
    db: Session = Depends(get_db)
):
    """
    Main x402 Payment Interceptor Endpoint.
    Evaluates proposed payment against agent policy rules and heuristic risk engine.
    """
    engine_instance = PolicyEngine(db)

    decision, status_code, risk_score, reasons, validator_details = engine_instance.evaluate_payment(
        agent_id=req.agent_id,
        merchant_id=req.merchant_id,
        merchant_name=req.merchant_name,
        amount=req.amount,
        currency=req.currency,
        resource_requested=req.resource_requested,
        scenario_tag="API_REQUEST"
    )

    settlement_hash = None
    if decision == "ALLOW":
        settlement_res = MockX402Settlement.execute_settlement(
            req.agent_id, req.merchant_id, req.amount, req.currency
        )
        settlement_hash = settlement_res["tx_hash"]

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
        agent_id=req.agent_id,
        merchant_id=req.merchant_id,
        merchant_name=req.merchant_name,
        amount=req.amount,
        currency=req.currency,
        resource_requested=req.resource_requested,
        decision=decision,
        status_code=status_code,
        risk_score=risk_score,
        reasons=reasons,
        validator_details=val_details_json,
        settlement_tx_hash=settlement_hash,
        scenario_tag="API_AUTHORIZATION"
    )

    db.add(audit_entry)
    db.commit()

    response_data = AuthorizationResponse(
        audit_id=audit_id,
        timestamp=now.isoformat(),
        agent_id=req.agent_id,
        merchant_id=req.merchant_id,
        merchant_name=req.merchant_name,
        amount=req.amount,
        currency=req.currency,
        decision=decision,
        status_code=status_code,
        risk_score=risk_score,
        reasons=reasons,
        validator_details=validator_details,
        settlement_tx_hash=settlement_hash,
        scenario_tag="API_AUTHORIZATION"
    )

    # Broadcast event to frontend WebSocket clients
    await manager.broadcast({
        "type": "TRANSACTION_EVENT",
        "data": response_data.model_dump()
    })

    if status_code == 403:
        raise HTTPException(status_code=403, detail=response_data.model_dump())

    return response_data

@app.get("/transactions", response_model=TransactionListResponse)
def get_transactions(
    agent_id: Optional[str] = Query(None, description="Filter by agent_id"),
    decision: Optional[str] = Query(None, description="Filter by decision (ALLOW, BLOCK, FLAG)"),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """
    Paginated audit log of transaction decisions with optional filters.
    """
    query = db.query(TransactionAuditModel)

    if agent_id:
        query = query.filter(TransactionAuditModel.agent_id == agent_id)
    if decision:
        query = query.filter(TransactionAuditModel.decision == decision.upper())

    total = query.count()
    items = query.order_by(TransactionAuditModel.timestamp.desc()).offset((page - 1) * limit).limit(limit).all()

    formatted_items = []
    for item in items:
        val_details = [
            {
                "validator_name": v.get("validator_name", ""),
                "passed": v.get("passed", True),
                "reason": v.get("reason", ""),
                "risk_contribution": v.get("risk_contribution", 0.0)
            }
            for v in (item.validator_details or [])
        ]
        formatted_items.append(
            AuthorizationResponse(
                audit_id=item.id,
                timestamp=item.timestamp.isoformat(),
                agent_id=item.agent_id,
                merchant_id=item.merchant_id,
                merchant_name=item.merchant_name,
                amount=item.amount,
                currency=item.currency,
                decision=item.decision,
                status_code=item.status_code,
                risk_score=item.risk_score,
                reasons=item.reasons or [],
                validator_details=val_details,
                settlement_tx_hash=item.settlement_tx_hash,
                scenario_tag=item.scenario_tag
            )
        )

    return TransactionListResponse(
        total=total,
        page=page,
        limit=limit,
        items=formatted_items
    )

@app.get("/policies", response_model=List[AgentPolicySchema])
def get_policies(db: Session = Depends(get_db)):
    """
    Retrieve active policies for all agents.
    """
    policies = db.query(AgentPolicyModel).all()
    return policies

@app.get("/policies/{agent_id}", response_model=AgentPolicySchema)
def get_policy(agent_id: str, db: Session = Depends(get_db)):
    policy = db.query(AgentPolicyModel).filter_by(agent_id=agent_id).first()
    if not policy:
        raise HTTPException(status_code=404, detail=f"Policy for agent '{agent_id}' not found")
    return policy

@app.put("/policies/{agent_id}", response_model=AgentPolicySchema)
async def update_policy(
    agent_id: str,
    update_data: AgentPolicyUpdateSchema,
    db: Session = Depends(get_db)
):
    """
    Update spending policy rules for a specific agent.
    """
    policy = db.query(AgentPolicyModel).filter_by(agent_id=agent_id).first()
    if not policy:
        raise HTTPException(status_code=404, detail=f"Policy for agent '{agent_id}' not found")

    update_dict = update_data.model_dump(exclude_unset=True)
    for key, value in update_dict.items():
        setattr(policy, key, value)

    policy.updated_at = datetime.utcnow()
    db.add(policy)
    db.commit()
    db.refresh(policy)

    # Broadcast policy update event
    policy_schema = AgentPolicySchema.model_validate(policy)
    await manager.broadcast({
        "type": "POLICY_UPDATED",
        "data": policy_schema.model_dump(mode="json")
    })

    return policy_schema

@app.get("/budget/{agent_id}", response_model=BudgetStatusResponse)
def get_budget_status(agent_id: str, db: Session = Depends(get_db)):
    """
    Get budget status (spent, remaining, limits) for a given agent.
    """
    policy = db.query(AgentPolicyModel).filter_by(agent_id=agent_id).first()
    if not policy:
        raise HTTPException(status_code=404, detail=f"Agent policy '{agent_id}' not found")

    engine_instance = PolicyEngine(db)
    ledger = engine_instance._get_updated_budget_ledger(agent_id, policy)

    daily_rem = max(0.0, policy.daily_budget - ledger.daily_spent)
    monthly_rem = max(0.0, policy.monthly_budget - ledger.monthly_spent)

    pct_daily = round((ledger.daily_spent / policy.daily_budget * 100.0), 1) if policy.daily_budget > 0 else 0.0
    pct_monthly = round((ledger.monthly_spent / policy.monthly_budget * 100.0), 1) if policy.monthly_budget > 0 else 0.0

    return BudgetStatusResponse(
        agent_id=agent_id,
        daily_budget=policy.daily_budget,
        daily_spent=ledger.daily_spent,
        daily_remaining=daily_rem,
        monthly_budget=policy.monthly_budget,
        monthly_spent=ledger.monthly_spent,
        monthly_remaining=monthly_rem,
        percentage_daily_used=pct_daily,
        percentage_monthly_used=pct_monthly
    )

@app.post("/demo/run")
async def run_demo_scenarios(background_tasks: BackgroundTasks):
    """
    Triggers the automated 5-scenario demo runner script asynchronously and streams logs over WebSocket.
    """
    async def async_run():
        db = SessionLocal()
        try:
            runner = DemoScenarioRunner(db, broadcast_callback=manager.broadcast)
            await runner.run_all_scenarios()
        finally:
            db.close()

    background_tasks.add_task(async_run)
    return {
        "status": "STARTED",
        "message": "Demo scenarios suite triggered. Streaming updates live over WebSocket."
    }

# ----------------- WebSocket Live Stream ----------------- #

@app.websocket("/ws/live")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Keep connection alive & receive optional client commands
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_json({"type": "pong", "time": datetime.utcnow().isoformat()})
    except WebSocketDisconnect:
        manager.disconnect(websocket)

@app.get("/")
def read_root():
    index_file = os.path.join(FRONTEND_DIST, "index.html")
    if os.path.exists(index_file):
        from fastapi.responses import FileResponse
        return FileResponse(index_file)
    return {
        "system": "Agent Spend Policy Guard",
        "status": "ONLINE",
        "protocol": "x402 HTTP Payment Interceptor",
        "timestamp": datetime.utcnow().isoformat()
    }

# Serve static assets if compiled React build exists
if os.path.exists(FRONTEND_DIST):
    assets_dir = os.path.join(FRONTEND_DIST, "assets")
    if os.path.exists(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")



