import React from 'react';

export default function MetricCards({ transactions = [], policies = [] }) {
  const totalProcessed = transactions.length;
  const approvedList = transactions.filter(t => t.decision === 'ALLOW');
  const blockedList = transactions.filter(t => t.decision === 'BLOCK');
  const flaggedList = transactions.filter(t => t.decision === 'FLAG');

  const totalSpent = approvedList.reduce((acc, curr) => acc + (curr.amount || 0), 0);
  const avgRiskScore = totalProcessed > 0
    ? (transactions.reduce((acc, curr) => acc + (curr.risk_score || 0), 0) / totalProcessed).toFixed(2)
    : '0.00';

  const approvalRate = totalProcessed > 0
    ? ((approvedList.length / totalProcessed) * 100).toFixed(0)
    : '100';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
      
      {/* 1. Total Evaluated */}
      <div className="p-5 console-card flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#6B7066] uppercase tracking-wider font-sans">Total Intercepted</span>
          <span className="px-2 py-0.5 console-chip chip-muted">
            {policies.length} AGENTS
          </span>
        </div>
        <div>
          <div className="text-3xl font-semibold text-[#171916] font-mono tabular-nums tracking-tight">
            {totalProcessed} <span className="text-xs font-normal text-[#6B7066] font-sans">requests</span>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-xs font-sans">
            <span className="text-[#6B7066]">Approval Rate:</span>
            <span className="font-mono text-[#2E7D4F] font-bold tabular-nums">{approvalRate}%</span>
          </div>
        </div>
      </div>

      {/* 2. Settled Volume */}
      <div className="p-5 console-card flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#6B7066] uppercase tracking-wider font-sans">Settled Volume</span>
          <span className="px-2 py-0.5 console-chip chip-approved">
            x402 Verified
          </span>
        </div>
        <div>
          <div className="text-3xl font-semibold text-[#2E7D4F] font-mono tabular-nums tracking-tight">
            ${totalSpent.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="mt-2.5 flex items-center justify-between text-xs font-sans">
            <span className="text-[#6B7066]">Approved Txs:</span>
            <span className="font-mono text-[#171916] font-bold tabular-nums">{approvedList.length}</span>
          </div>
        </div>
      </div>

      {/* 3. Policy Interceptions */}
      <div className="p-5 console-card flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#6B7066] uppercase tracking-wider font-sans">Interceptions</span>
          <span className="px-2 py-0.5 console-chip chip-blocked">
            Blocked / Flagged
          </span>
        </div>
        <div>
          <div className="text-3xl font-semibold text-[#171916] font-mono tabular-nums tracking-tight flex items-baseline gap-2">
            <span>{blockedList.length + flaggedList.length}</span>
            <span className="text-xs font-normal text-[#B3402E] font-sans">
              ({blockedList.length} blocked)
            </span>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-xs font-sans">
            <span className="text-[#6B7066]">Flagged Review:</span>
            <span className="font-mono text-[#A87A1F] font-bold tabular-nums">{flaggedList.length}</span>
          </div>
        </div>
      </div>

      {/* 4. Avg Risk Score */}
      <div className="p-5 console-card flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#6B7066] uppercase tracking-wider font-sans">Mean Risk Index</span>
          <span className="px-2 py-0.5 console-chip chip-accent">
            Heuristic Engine
          </span>
        </div>
        <div>
          <div className="text-3xl font-semibold text-[#171916] font-mono tabular-nums tracking-tight flex items-baseline gap-1">
            <span className={Number(avgRiskScore) > 0.4 ? 'text-[#A87A1F]' : 'text-[#1F5C4F]'}>
              {avgRiskScore}
            </span>
            <span className="text-xs text-[#6B7066] font-normal">/ 1.00</span>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-xs font-sans">
            <span className="text-[#6B7066]">Active Vectors:</span>
            <span className="font-mono text-[#171916] font-bold tabular-nums">4 Active</span>
          </div>
        </div>
      </div>

    </div>
  );
}




