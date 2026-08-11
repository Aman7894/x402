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
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      
      {/* 1. Total Evaluated */}
      <div className="p-5 clay-panel flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#8890A6] uppercase tracking-wider">Total Intercepted</span>
          <span className="px-2.5 py-0.5 text-[10px] font-mono clay-badge status-muted font-bold">
            {policies.length} AGENTS
          </span>
        </div>
        <div>
          <div className="text-3xl font-normal text-[#3A4258] font-mono tabular-nums tracking-tight">
            {totalProcessed} <span className="text-xs font-normal text-[#8890A6] font-sans">requests</span>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-xs">
            <span className="text-[#8890A6]">Approval Rate:</span>
            <span className="font-mono text-[#1E6B38] font-bold">{approvalRate}%</span>
          </div>
        </div>
      </div>

      {/* 2. Settled Volume */}
      <div className="p-5 clay-panel flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#8890A6] uppercase tracking-wider">Settled Volume</span>
          <span className="px-2.5 py-0.5 text-[10px] font-mono clay-badge status-approved font-bold">
            x402 Verified
          </span>
        </div>
        <div>
          <div className="text-3xl font-normal text-[#1E6B38] font-mono tabular-nums tracking-tight">
            ${totalSpent.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="mt-2.5 flex items-center justify-between text-xs">
            <span className="text-[#8890A6]">Approved Txs:</span>
            <span className="font-mono text-[#3A4258] font-bold">{approvedList.length}</span>
          </div>
        </div>
      </div>

      {/* 3. Policy Interceptions */}
      <div className="p-5 clay-panel flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#8890A6] uppercase tracking-wider">Interceptions</span>
          <span className="px-2.5 py-0.5 text-[10px] font-mono clay-badge status-blocked font-bold">
            Blocked / Flagged
          </span>
        </div>
        <div>
          <div className="text-3xl font-normal text-[#3A4258] font-mono tabular-nums tracking-tight flex items-baseline gap-2">
            <span>{blockedList.length + flaggedList.length}</span>
            <span className="text-xs font-normal text-[#9C271D] font-sans">
              ({blockedList.length} blocked)
            </span>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-xs">
            <span className="text-[#8890A6]">Flagged Review:</span>
            <span className="font-mono text-[#8C5B0D] font-bold">{flaggedList.length}</span>
          </div>
        </div>
      </div>

      {/* 4. Avg Risk Score */}
      <div className="p-5 clay-panel flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#8890A6] uppercase tracking-wider">Mean Risk Index</span>
          <span className="px-2.5 py-0.5 text-[10px] font-mono clay-badge status-accent font-bold">
            Heuristic Engine
          </span>
        </div>
        <div>
          <div className="text-3xl font-normal text-[#3A4258] font-mono tabular-nums tracking-tight flex items-baseline gap-1">
            <span className={Number(avgRiskScore) > 0.4 ? 'text-[#8C5B0D]' : 'text-[#3B5CBD]'}>
              {avgRiskScore}
            </span>
            <span className="text-xs text-[#8890A6] font-normal">/ 1.00</span>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-xs">
            <span className="text-[#8890A6]">Active Risk Vectors:</span>
            <span className="font-mono text-[#3A4258] font-bold">4 Active</span>
          </div>
        </div>
      </div>

    </div>
  );
}



