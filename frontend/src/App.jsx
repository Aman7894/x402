import React, { useState, useEffect, useRef } from 'react';
import Navbar from './components/Navbar';
import MetricCards from './components/MetricCards';
import TransactionFeed from './components/TransactionFeed';
import BudgetOverview from './components/BudgetOverview';
import PolicyEditor from './components/PolicyEditor';
import DemoRunnerCard from './components/DemoRunnerCard';
import RiskAnalytics from './components/RiskAnalytics';

const API_BASE = import.meta.env.VITE_API_URL || '';

export default function App() {
  const [transactions, setTransactions] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [budgets, setBudgets] = useState({});
  const [demoLogs, setDemoLogs] = useState([]);
  const [isConnected, setIsConnected] = useState(false);

  const wsRef = useRef(null);

  // Fetch Data Function
  const fetchAllData = async () => {
    try {
      // 1. Transactions
      const txRes = await fetch(`${API_BASE}/transactions?limit=50`);
      if (txRes.ok) {
        const txData = await txRes.json();
        setTransactions(txData.items || []);
      }

      // 2. Policies
      const polRes = await fetch(`${API_BASE}/policies`);
      if (polRes.ok) {
        const polData = await polRes.json();
        setPolicies(polData || []);

        // 3. Budgets per policy
        const budgetMap = {};
        for (const p of polData) {
          const bRes = await fetch(`${API_BASE}/budget/${p.agent_id}`);
          if (bRes.ok) {
            budgetMap[p.agent_id] = await bRes.json();
          }
        }
        setBudgets(budgetMap);
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    }
  };

  useEffect(() => {
    fetchAllData();

    // WebSocket setup
    let wsUrl = import.meta.env.VITE_WS_URL;
    if (!wsUrl) {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const host = window.location.host;
      wsUrl = `${protocol}//${host}/ws/live`;
    }

    const ws = new WebSocket(wsUrl);

    wsRef.current = ws;

    ws.onopen = () => {
      console.log('WebSocket connected');
      setIsConnected(true);
    };

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);

        if (message.type === 'TRANSACTION_EVENT') {
          setTransactions(prev => [message.data, ...prev]);
          // Refresh budget for agent
          if (message.data.agent_id) {
            fetch(`${API_BASE}/budget/${message.data.agent_id}`)
              .then(res => res.json())
              .then(bData => {
                setBudgets(prev => ({ ...prev, [message.data.agent_id]: bData }));
              })
              .catch(err => console.error(err));
          }
        } else if (message.type === 'DEMO_STEP') {
          setDemoLogs(prev => [...prev, message]);
        } else if (message.type === 'POLICY_UPDATED') {
          setPolicies(prev => prev.map(p => p.agent_id === message.data.agent_id ? message.data : p));
        }
      } catch (err) {
        console.error('Error parsing WS message:', err);
      }
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
      setIsConnected(false);
    };

    // Polling fallback interval every 5 seconds
    const pollInterval = setInterval(() => {
      fetchAllData();
    }, 5000);

    return () => {
      ws.close();
      clearInterval(pollInterval);
    };
  }, []);

  const handleRunDemo = async () => {
    setDemoLogs([]);
    try {
      const res = await fetch(`${API_BASE}/demo/run`, { method: 'POST' });
      const data = await res.json();
      console.log('Demo triggered:', data);
    } catch (err) {
      console.error('Error triggering demo:', err);
    }
  };

  const handleSavePolicy = async (agentId, updatedPolicy) => {
    try {
      const res = await fetch(`${API_BASE}/policies/${agentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedPolicy)
      });
      if (res.ok) {
        const data = await res.json();
        setPolicies(prev => prev.map(p => p.agent_id === agentId ? data : p));
        fetchAllData();
      }
    } catch (err) {
      console.error('Error saving policy:', err);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F3] text-[#171916] font-sans selection:bg-[#DCE6E1] selection:text-[#1F5C4F]">
      {/* Header */}
      <Navbar isConnected={isConnected} onRefresh={fetchAllData} />

      {/* Main Content Dashboard */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Metric Cards Top Overview */}
        <MetricCards transactions={transactions} policies={policies} />

        {/* Middle Section: Demo Runner Terminal & Live Audit Stream */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <DemoRunnerCard onRunDemo={handleRunDemo} demoLogs={demoLogs} />
          <TransactionFeed transactions={transactions} />
        </div>

        {/* Bottom Section: Budget Ledgers, Policy Editor & Risk Threat Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <BudgetOverview budgets={budgets} policies={policies} />
          <PolicyEditor policies={policies} onSavePolicy={handleSavePolicy} />
          <RiskAnalytics transactions={transactions} />
        </div>

      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-[#6B7066] font-mono border-t border-[#E0E2DD] bg-[#FFFFFF]">
        Agent Spend Policy Guard • x402 Protocol Interceptor • Ledger Console Design System
      </footer>
    </div>
  );
}


