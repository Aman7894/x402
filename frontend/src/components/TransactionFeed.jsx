import React, { useState } from 'react';
import { CheckCircle2, XCircle, AlertTriangle, ChevronRight, Search, Info, X, ExternalLink } from 'lucide-react';
import PolicyChecklistStrip from './PolicyChecklistStrip';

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

  const activeTransactionForStrip = selectedTx || transactions[0] || null;

  const countAllow = transactions.filter(t => t.decision === 'ALLOW').length;
  const countBlock = transactions.filter(t => t.decision === 'BLOCK').length;
  const countFlag = transactions.filter(t => t.decision === 'FLAG').length;

  return (
    <div className="console-card p-5 flex flex-col h-full">
      
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3 pb-3 border-b border-[#E0E2DD]">
        <div>
          <h2 className="text-sm font-bold text-[#171916] font-display flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#2E7D4F] animate-pulse"></span>
            Real-Time Audit Stream
          </h2>
          <p className="text-xs text-[#6B7066] font-sans">Synchronous payment authorizations & policy engine checks</p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center space-x-1.5 font-sans text-xs">
          {[
            { id: 'ALL', label: 'All', count: transactions.length },
            { id: 'ALLOW', label: 'Allowed', count: countAllow },
            { id: 'BLOCK', label: 'Blocked', count: countBlock },
            { id: 'FLAG', label: 'Flagged', count: countFlag },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setFilter(item.id)}
              className={`px-2.5 py-1 text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                filter === item.id
                  ? 'console-btn-primary'
                  : 'console-btn text-[#171916]'
              }`}
            >
              <span>{item.label}</span>
              <span className="text-[10px] font-mono tabular-nums opacity-80">({item.count})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Signature Element: Policy Checklist Strip */}
      <PolicyChecklistStrip transaction={activeTransactionForStrip} />

      {/* Search Input Bar */}
      <div className="relative mb-3">
        <Search className="w-4 h-4 text-[#6B7066] absolute left-3 top-2.5" />
        <input
          type="text"
          placeholder="Filter by merchant domain, agent ID, or audit hash..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full console-input px-3 py-1.5 pl-9 text-xs text-[#171916] placeholder-[#6B7066] font-sans"
        />
        {searchQuery && (
          <button onClick={() => setSearchQuery('')} className="absolute right-3 top-2.5 text-[#6B7066] hover:text-[#171916]">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Feed Stream - Dense Tabular Rows with 2px Left Border Stripe */}
      <div className="flex-1 overflow-y-auto space-y-1.5 pr-0.5 max-h-[460px]">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-[#6B7066] text-xs italic font-sans">
            No transactions found matching filter parameters.
          </div>
        ) : (
          filtered.map((tx) => (
            <div
              key={tx.audit_id}
              onClick={() => setSelectedTx(tx)}
              className={`p-3 console-feed-row cursor-pointer flex items-center justify-between group text-xs ${
                tx.decision === 'ALLOW' ? 'stripe-approved' :
                tx.decision === 'BLOCK' ? 'stripe-blocked' : 'stripe-flagged'
              }`}
            >
              {/* Left Column: Status Icon + Merchant info */}
              <div className="flex items-center space-x-3 min-w-0">
                <StatusStripeLabel decision={tx.decision} />
                <div className="min-w-0">
                  <div className="flex items-center space-x-2 truncate">
                    <span className="font-semibold text-[#171916] truncate text-xs font-sans">{tx.merchant_name}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 console-chip chip-muted shrink-0 tabular-nums">
                      {tx.agent_id}
                    </span>
                    {tx.scenario_tag && (
                      <span className="text-[9px] uppercase font-mono px-1.5 py-0.5 console-chip chip-accent shrink-0 hidden sm:inline">
                        {tx.scenario_tag.replace('SCENARIO_', 'S')}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#6B7066] truncate mt-0.5 font-sans">
                    {tx.reasons && tx.reasons[0] ? tx.reasons[0] : 'Evaluated by Policy Engine'}
                  </p>
                </div>
              </div>

              {/* Right Column: Amount & Risk Score */}
              <div className="flex items-center space-x-3 shrink-0 pl-2">
                <div className="text-right">
                  <div className="font-mono font-bold text-[#171916] text-xs tabular-nums">
                    ${tx.amount?.toFixed(2)} <span className="text-[10px] text-[#6B7066] font-normal">{tx.currency}</span>
                  </div>
                  <div className="flex items-center justify-end space-x-1 text-[10px] text-[#6B7066] mt-0.5 font-mono tabular-nums">
                    <span>Risk:</span>
                    <span className={tx.risk_score >= 0.6 ? 'text-[#B3402E] font-bold' : tx.risk_score >= 0.3 ? 'text-[#A87A1F] font-bold' : 'text-[#2E7D4F] font-bold'}>
                      {tx.risk_score?.toFixed(2)}
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#6B7066] group-hover:text-[#1F5C4F] transition-colors" />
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

function StatusStripeLabel({ decision }) {
  if (decision === 'ALLOW') {
    return (
      <div className="flex items-center space-x-1 text-[#2E7D4F] shrink-0 font-mono text-[10px] font-bold">
        <CheckCircle2 className="w-3.5 h-3.5" />
        <span>ALLOW</span>
      </div>
    );
  }
  if (decision === 'BLOCK') {
    return (
      <div className="flex items-center space-x-1 text-[#B3402E] shrink-0 font-mono text-[10px] font-bold">
        <XCircle className="w-3.5 h-3.5" />
        <span>BLOCK</span>
      </div>
    );
  }
  return (
    <div className="flex items-center space-x-1 text-[#A87A1F] shrink-0 font-mono text-[10px] font-bold">
      <AlertTriangle className="w-3.5 h-3.5" />
      <span>FLAG</span>
    </div>
  );
}

function AuditDetailModal({ tx, onClose }) {
  return (
    <div className="fixed inset-0 z-50 bg-[#171916]/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="console-modal max-w-xl w-full p-6 relative overflow-hidden max-h-[90vh] overflow-y-auto">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#E0E2DD] pb-3 mb-4">
          <div className="flex items-center space-x-3">
            <StatusStripeLabel decision={tx.decision} />
            <div>
              <h3 className="text-sm font-bold text-[#171916] font-display flex items-center gap-2">
                Audit Record: <span className="font-mono text-[#1F5C4F] tabular-nums">{tx.audit_id}</span>
              </h3>
              <p className="text-[11px] text-[#6B7066] font-mono tabular-nums">{new Date(tx.timestamp).toLocaleString()}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 console-btn text-[#171916] hover:text-[#1F5C4F]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 console-card-subtle text-xs mb-4">
          <div>
            <span className="text-[10px] text-[#6B7066] uppercase font-bold font-sans">Agent ID</span>
            <div className="font-mono font-bold text-[#171916] mt-0.5 tabular-nums">{tx.agent_id}</div>
          </div>
          <div>
            <span className="text-[10px] text-[#6B7066] uppercase font-bold font-sans">Merchant</span>
            <div className="font-semibold text-[#171916] mt-0.5 truncate font-sans">{tx.merchant_name}</div>
          </div>
          <div>
            <span className="text-[10px] text-[#6B7066] uppercase font-bold font-sans">Amount</span>
            <div className="font-mono font-bold text-[#2E7D4F] mt-0.5 tabular-nums">${tx.amount?.toFixed(2)}</div>
          </div>
          <div>
            <span className="text-[10px] text-[#6B7066] uppercase font-bold font-sans">Risk Score</span>
            <div className={`font-mono font-bold mt-0.5 tabular-nums ${tx.risk_score >= 0.6 ? 'text-[#B3402E]' : 'text-[#2E7D4F]'}`}>
              {tx.risk_score?.toFixed(2)} / 1.0
            </div>
          </div>
        </div>

        {/* Reasoning */}
        <div className="mb-4">
          <h4 className="text-[11px] font-bold text-[#6B7066] uppercase tracking-wider mb-1.5 font-sans">Rule Engine Reasoning</h4>
          <div className="p-3 console-card-subtle space-y-1.5">
            {tx.reasons?.map((reason, idx) => (
              <div key={idx} className="flex items-start space-x-2 text-xs font-sans">
                <Info className="w-4 h-4 text-[#1F5C4F] shrink-0 mt-0.5" />
                <span className="text-[#171916]">{reason}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Pipeline Validators */}
        <div className="mb-4">
          <h4 className="text-[11px] font-bold text-[#6B7066] uppercase tracking-wider mb-1.5 font-sans">Validator Pipeline Matrix</h4>
          <div className="space-y-1.5">
            {tx.validator_details?.map((v, idx) => (
              <div
                key={idx}
                className="p-2.5 console-card flex items-center justify-between text-xs"
              >
                <div className="flex items-center space-x-2.5">
                  {v.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-[#2E7D4F] shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[#B3402E] shrink-0" />
                  )}
                  <div>
                    <span className="font-mono text-[#171916] font-bold">{v.validator_name}</span>
                    <p className="text-[#6B7066] text-[11px] mt-0.5 font-sans">{v.reason}</p>
                  </div>
                </div>
                {v.risk_contribution > 0 && (
                  <span className="px-2 py-0.5 console-chip chip-flagged text-[10px] font-mono tabular-nums">
                    +{v.risk_contribution.toFixed(2)} Risk
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Settlement Tx Hash */}
        {tx.settlement_tx_hash && (
          <div className="p-3 console-chip chip-approved flex items-center justify-between text-xs font-mono tabular-nums">
            <div>
              <span className="font-bold text-[#2E7D4F]">x402 Settlement Verified</span>
              <div className="text-[#171916] text-[11px] truncate max-w-sm mt-0.5 font-mono">
                {tx.settlement_tx_hash}
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-[#2E7D4F] shrink-0" />
          </div>
        )}

      </div>
    </div>
  );
}




