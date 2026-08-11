import React, { useState } from 'react';
import { CheckCircle2, XCircle, ChevronRight, Search, Info, X, ExternalLink } from 'lucide-react';

export default function TransactionFeed({ transactions = [] }) {
  const [filter, setFilter] = useState('ALL'); // ALL, ALLOW, BLOCK, FLAG
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTx, setSelectedTx] = useState(null);

  const filtered = transactions.filter(t => {
    const matchesFilter = filter === 'ALL' || t.decision === filter;
    const matchesSearch = !searchQuery || 
      t.merchant_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.agent_id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.audit_id?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const countAllow = transactions.filter(t => t.decision === 'ALLOW').length;
  const countBlock = transactions.filter(t => t.decision === 'BLOCK').length;
  const countFlag = transactions.filter(t => t.decision === 'FLAG').length;

  return (
    <div className="clay-panel p-6 flex flex-col h-full">
      
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-[#C8D1DC]/40">
        <div>
          <h2 className="text-sm font-bold text-[#3A4258] flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#2D8A4E] animate-pulse"></span>
            Real-Time Audit Stream
          </h2>
          <p className="text-xs text-[#8890A6]">Synchronous payment authorizations & policy engine checks</p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center space-x-2 font-mono text-xs">
          {[
            { id: 'ALL', label: 'All', count: transactions.length },
            { id: 'ALLOW', label: 'Allowed', count: countAllow },
            { id: 'BLOCK', label: 'Blocked', count: countBlock },
            { id: 'FLAG', label: 'Flagged', count: countFlag },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setFilter(item.id)}
              className={`px-3 py-1.5 text-[11px] font-bold flex items-center gap-1.5 transition-all ${
                filter === item.id
                  ? 'clay-btn-primary'
                  : 'clay-btn text-[#3A4258]'
              }`}
            >
              <span>{item.label}</span>
              <span className="text-[10px] opacity-75">({item.count})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="relative mb-3.5">
        <Search className="w-4 h-4 text-[#8890A6] absolute left-4 top-3" />
        <input
          type="text"
          placeholder="Filter by merchant domain, agent ID, or audit hash..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full clay-input px-4 py-2.5 pl-10 text-xs text-[#3A4258] placeholder-[#8890A6] font-mono"
        />
        {searchQuery && (
          <button onClick={() => setSearchQuery('')} className="absolute right-4 top-3 text-[#8890A6] hover:text-[#3A4258]">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Feed Stream - Flatter Rows for Live Stream Performance (Constraint #2) */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[500px]">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-[#8890A6] text-xs italic">
            No transactions found matching filter parameters.
          </div>
        ) : (
          filtered.map((tx) => (
            <div
              key={tx.audit_id}
              onClick={() => setSelectedTx(tx)}
              className="p-3.5 feed-row cursor-pointer flex items-center justify-between group text-xs"
            >
              {/* Left Column: Status Badge & Merchant info */}
              <div className="flex items-center space-x-3.5 min-w-0">
                <StatusBadge decision={tx.decision} />
                <div className="min-w-0">
                  <div className="flex items-center space-x-2 truncate">
                    <span className="font-semibold text-[#3A4258] truncate text-xs">{tx.merchant_name}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 clay-badge status-muted shrink-0">
                      {tx.agent_id}
                    </span>
                    {tx.scenario_tag && (
                      <span className="text-[9px] uppercase font-mono px-2 py-0.5 clay-badge status-accent shrink-0 hidden sm:inline">
                        {tx.scenario_tag.replace('SCENARIO_', 'S')}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#8890A6] truncate mt-0.5 font-sans">
                    {tx.reasons && tx.reasons[0] ? tx.reasons[0] : 'Evaluated by Policy Engine'}
                  </p>
                </div>
              </div>

              {/* Right Column: Amount & Risk Score */}
              <div className="flex items-center space-x-4 shrink-0 pl-2">
                <div className="text-right">
                  <div className="font-mono font-bold text-[#3A4258] text-xs tabular-nums">
                    ${tx.amount?.toFixed(2)} <span className="text-[10px] text-[#8890A6] font-normal">{tx.currency}</span>
                  </div>
                  <div className="flex items-center justify-end space-x-1 text-[10px] text-[#8890A6] mt-0.5 font-mono">
                    <span>Risk:</span>
                    <span className={tx.risk_score >= 0.6 ? 'text-[#9C271D] font-bold' : tx.risk_score >= 0.3 ? 'text-[#8C5B0D] font-bold' : 'text-[#1E6B38] font-bold'}>
                      {tx.risk_score?.toFixed(2)}
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#8890A6] group-hover:text-[#5B7FDE] transition-colors" />
              </div>
            </div>
          ))
        )}
      </div>

      {/* Audit Detail Modal */}
      {selectedTx && (
        <AuditDetailModal tx={selectedTx} onClose={() => setSelectedTx(null)} />
      )}

    </div>
  );
}

function StatusBadge({ decision }) {
  if (decision === 'ALLOW') {
    return (
      <span className="px-2.5 py-1 text-[10px] font-mono font-bold clay-badge status-approved shrink-0">
        ALLOW
      </span>
    );
  }
  if (decision === 'BLOCK') {
    return (
      <span className="px-2.5 py-1 text-[10px] font-mono font-bold clay-badge status-blocked shrink-0">
        BLOCK
      </span>
    );
  }
  return (
    <span className="px-2.5 py-1 text-[10px] font-mono font-bold clay-badge status-flagged shrink-0">
      FLAG
    </span>
  );
}

function AuditDetailModal({ tx, onClose }) {
  return (
    <div className="fixed inset-0 z-50 bg-[#3A4258]/40 backdrop-blur-md flex items-center justify-center p-4">
      <div className="clay-panel max-w-xl w-full p-6 shadow-2xl relative overflow-hidden max-h-[90vh] overflow-y-auto">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#C8D1DC]/40 pb-4 mb-4">
          <div className="flex items-center space-x-3">
            <StatusBadge decision={tx.decision} />
            <div>
              <h3 className="text-sm font-bold text-[#3A4258] flex items-center gap-2">
                Audit Record: <span className="font-mono text-[#5B7FDE]">{tx.audit_id}</span>
              </h3>
              <p className="text-[11px] text-[#8890A6] font-mono">{new Date(tx.timestamp).toLocaleString()}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 clay-btn text-[#3A4258] hover:text-[#5B7FDE]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 clay-panel-subtle text-xs mb-4">
          <div>
            <span className="text-[10px] text-[#8890A6] uppercase font-bold">Agent ID</span>
            <div className="font-mono font-bold text-[#3A4258] mt-0.5">{tx.agent_id}</div>
          </div>
          <div>
            <span className="text-[10px] text-[#8890A6] uppercase font-bold">Merchant</span>
            <div className="font-bold text-[#3A4258] mt-0.5 truncate">{tx.merchant_name}</div>
          </div>
          <div>
            <span className="text-[10px] text-[#8890A6] uppercase font-bold">Amount</span>
            <div className="font-mono font-bold text-[#1E6B38] mt-0.5">${tx.amount?.toFixed(2)}</div>
          </div>
          <div>
            <span className="text-[10px] text-[#8890A6] uppercase font-bold">Risk Score</span>
            <div className={`font-mono font-bold mt-0.5 ${tx.risk_score >= 0.6 ? 'text-[#9C271D]' : 'text-[#1E6B38]'}`}>
              {tx.risk_score?.toFixed(2)} / 1.0
            </div>
          </div>
        </div>

        {/* Reasoning */}
        <div className="mb-4">
          <h4 className="text-[11px] font-bold text-[#8890A6] uppercase tracking-wider mb-2">Rule Engine Reasoning</h4>
          <div className="p-3.5 clay-panel-subtle space-y-1.5">
            {tx.reasons?.map((reason, idx) => (
              <div key={idx} className="flex items-start space-x-2 text-xs">
                <Info className="w-4 h-4 text-[#5B7FDE] shrink-0 mt-0.5" />
                <span className="text-[#3A4258]">{reason}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Pipeline Validators */}
        <div className="mb-4">
          <h4 className="text-[11px] font-bold text-[#8890A6] uppercase tracking-wider mb-2">Validator Pipeline Matrix</h4>
          <div className="space-y-2">
            {tx.validator_details?.map((v, idx) => (
              <div
                key={idx}
                className="p-3 feed-row flex items-center justify-between text-xs"
              >
                <div className="flex items-center space-x-2.5">
                  {v.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-[#2D8A4E] shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[#C0392B] shrink-0" />
                  )}
                  <div>
                    <span className="font-mono text-[#3A4258] font-bold">{v.validator_name}</span>
                    <p className="text-[#8890A6] text-[11px] mt-0.5 font-sans">{v.reason}</p>
                  </div>
                </div>
                {v.risk_contribution > 0 && (
                  <span className="px-2 py-0.5 clay-badge status-flagged text-[10px] font-mono">
                    +{v.risk_contribution.toFixed(2)} Risk
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Settlement Tx Hash */}
        {tx.settlement_tx_hash && (
          <div className="p-3.5 rounded-[16px] status-approved flex items-center justify-between text-xs font-mono">
            <div>
              <span className="font-bold text-[#1E6B38]">x402 Settlement Verified</span>
              <div className="text-[#3A4258] text-[11px] truncate max-w-sm mt-0.5 font-mono">
                {tx.settlement_tx_hash}
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-[#1E6B38] shrink-0" />
          </div>
        )}

      </div>
    </div>
  );
}



