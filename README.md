# Agent Spend Policy Guard

**A policy-enforcement layer for autonomous AI agent payments via the x402 protocol.**

Built for Problem Statement Set 2

---

## The Problem

As AI agents become capable of making autonomous payments through **x402** (an emerging protocol built around the HTTP 402 "Payment Required" status), organizations gain a powerful new capability — and a new category of financial risk. An agent that can pay for APIs, data, and services on its own can also:

- Get manipulated (prompt injection) into paying a malicious or fake merchant
- Loop or malfunction, draining a budget in minutes through repeated micro-payments
- Exceed spending limits nobody explicitly approved
- Transact with vendors that were never vetted

**Agent Spend Policy Guard** sits between the agent and payment settlement, validating every transaction against configurable rules — spending limits, merchant allowlists, transaction frequency, budgets, and risk signals — before the money moves. It prevents unauthorized or unintended payments while keeping the autonomous payment experience seamless for legitimate transactions.

---

## How It Works

```
   AI Agent                 Policy Guard                  Merchant /
                          (this project)                  Settlement
      │                          │                             │
      │  1. Request payment      │                             │
      ├─────────────────────────▶│                             │
      │                          │  2. Run policy checks:       │
      │                          │     • Transaction limit      │
      │                          │     • Budget remaining       │
      │                          │     • Merchant allowlist     │
      │                          │     • Frequency / velocity   │
      │                          │     • Risk score             │
      │                          │                             │
      │                          │  3a. All pass → forward      │
      │                          ├────────────────────────────▶│
      │                          │  3b. Any fail → block/flag   │
      │◀─────────────────────────┤                             │
      │  4. Decision + reason    │                             │
      │                          │  5. Log decision for audit   │
```

Every transaction — approved, blocked, or flagged — is logged with full reasoning, giving a complete audit trail of agent spending behavior.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend / Policy Engine | FastAPI (Python), Pydantic v2 |
| Database | SQLite (Postgres-ready) |
| Frontend | React + Tailwind CSS |
| Payment Protocol | Mocked x402 flow (402 status, payment requirements, payment payload) |
| Real-time updates | Polling / WebSocket |

No real blockchain or wallet integration is used — settlement is simulated so the demo focuses entirely on the policy-decision logic, which is the actual value being demonstrated.

---

## Project Structure

```
├── backend/
│   ├── main.py              # FastAPI app entrypoint
│   ├── models.py             # Pydantic schemas (transactions, policies)
│   ├── policy_engine.py      # Core rules engine and validators
│   ├── db.py                  # Database connection and models
│   └── routers/               # API route handlers
├── mock_agent/
│   └── demo_scenarios.py     # Simulated agent payment scenarios
├── mock_merchant/            # Mock x402 merchant endpoint
├── frontend/                 # React + Tailwind dashboard
├── policies/                 # Example policy config files (JSON/YAML)
├── requirements.txt
└── README.md
```

---

## Policy Rules Supported

Each AI agent can be assigned its own policy, defining:

- **`per_transaction_limit`** — maximum amount allowed in a single payment
- **`daily_budget` / `monthly_budget`** — running spend limits with automatic tracking and reset
- **`merchant_allowlist` / `merchant_denylist`** — approved and blocked vendors
- **`frequency_limit`** — maximum number of transactions allowed within a time window
- **`risk_threshold`** — a 0–1 score above which a transaction is flagged or blocked
- **`action_on_violation`** — `block`, `flag_for_review`, or `allow_with_warning`

Risk scoring uses lightweight heuristics: unseen merchants, amounts significantly above an agent's historical average, high-frequency bursts, and merchant names that resemble known allowlisted merchants (typo-squatting detection).

---

## Getting Started

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

The API will be available at `http://localhost:8000`. Interactive docs at `http://localhost:8000/docs`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The dashboard will be available at `http://localhost:5173`.

### Running the Demo Scenarios

```bash
cd mock_agent
python demo_scenarios.py
```

This simulates a sequence of agent payment attempts, including legitimate payments, a non-allowlisted merchant attempt, a budget-exceeding payment, a rapid-fire burst (simulating a compromised agent), and a typo-squatted merchant payment — each demonstrating a different rule in the policy engine.

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/payment/authorize` | Validates a proposed payment against policy and forwards to settlement if approved |
| `GET` | `/transactions` | Paginated transaction log, filterable by `agent_id` and `decision` |
| `GET` | `/policies` | View active policies per agent |
| `GET` | `/budget/{agent_id}` | Remaining daily/monthly budget for an agent |

---

## Why This Approach

Most solutions in this space focus on *enabling* agent payments. This project focuses on the layer almost nobody builds: deciding whether a payment **should** happen at all, before it settles. It's not a payment gateway and not simple rate-limiting — it's a combined policy-decision point that evaluates budget, trust, frequency, and risk together, and produces an auditable, explainable decision every time.

---

## Team

Built by Team Zenith.
