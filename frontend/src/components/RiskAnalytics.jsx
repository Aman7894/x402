import React from 'react';
import { Fingerprint, ShieldCheck } from 'lucide-react';

export default function RiskAnalytics({ transactions = [] }) {
  const total = transactions.length || 1;

  const typoSquatTxs = transactions.filter(t => 
    t.reasons?.some(r => r.toLowerCase().includes('typo') || r.toLowerCase().includes('resemble') || r.toLowerCase().includes('mimic'))
  ).length;

  const burstTxs = transactions.filter(t => 
    t.reasons?.some(r => r.toLowerCase().includes('frequency') || r.toLowerCase().includes('burst') || r.toLowerCase().includes('rapid'))
  ).length;

  const denylistTxs = transactions.filter(t => 
    t.reasons?.some(r => r.toLowerCase().includes('denylist') || r.toLowerCase().includes('unauthorized') || r.toLowerCase().includes('allowed merchants list'))
  ).length;

  const budgetTxs = transactions.filter(t => 
    t.reasons?.some(r => r.toLowerCase().includes('budget') || r.toLowerCase().includes('limit'))
  ).length;

  const threatsTotal = (typoSquatTxs + burstTxs + denylistTxs + budgetTxs) || 1;

  return (
    <div className="console-card p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E0E2DD]">
          <div>
            <h2 className="text-sm font-bold text-[#171916] font-display flex items-center gap-2">
              <Fingerprint className="w-4 h-4 text-[#1F5C4F]" />
              Threat Signals & Heuristics
            </h2>
            <p className="text-xs text-[#6B7066] font-sans">Distribution of policy triggers & risk factors</p>
          </div>
          <span className="px-2 py-0.5 console-chip chip-accent uppercase font-mono font-bold tabular-nums">
            4 Heuristics
          </span>
        </div>

        <div className="space-y-3 mb-4">
          
          {/* Typo squatting */}
          <div className="p-3 console-card-subtle">
            <div className="flex items-center justify-between text-xs mb-1.5 font-bold font-sans">
              <span className="text-[#171916]">Typo-Squatting Phishing</span>
              <span className="font-mono text-[#B3402E] tabular-nums">{typoSquatTxs}</span>
            </div>
            <div className="w-full h-2 rounded-[3px] bg-[#E0E2DD] overflow-hidden">
              <div
                className="h-full bg-[#B3402E] rounded-[3px] transition-all duration-500"
                style={{ width: `${Math.min((typoSquatTxs / threatsTotal) * 100, 100)}%` }}
              ></div>
            </div>
            <p className="text-[10px] text-[#6B7066] mt-1 font-mono">Levenshtein distance & domain mimicry</p>
          </div>

          {/* Burst loops */}
          <div className="p-3 console-card-subtle">
            <div className="flex items-center justify-between text-xs mb-1.5 font-bold font-sans">
              <span className="text-[#171916]">Rapid Burst Attack Loops</span>
              <span className="font-mono text-[#A87A1F] tabular-nums">{burstTxs}</span>
            </div>
            <div className="w-full h-2 rounded-[3px] bg-[#E0E2DD] overflow-hidden">
              <div
                className="h-full bg-[#A87A1F] rounded-[3px] transition-all duration-500"
                style={{ width: `${Math.min((burstTxs / threatsTotal) * 100, 100)}%` }}
              ></div>
            </div>
            <p className="text-[10px] text-[#6B7066] mt-1 font-mono">Window velocity rate limiters</p>
          </div>

          {/* Unauthorized merchant */}
          <div className="p-3 console-card-subtle">
            <div className="flex items-center justify-between text-xs mb-1.5 font-bold font-sans">
              <span className="text-[#171916]">Denylist / Access Control</span>
              <span className="font-mono text-[#1F5C4F] tabular-nums">{denylistTxs}</span>
            </div>
            <div className="w-full h-2 rounded-[3px] bg-[#E0E2DD] overflow-hidden">
              <div
                className="h-full bg-[#1F5C4F] rounded-[3px] transition-all duration-500"
                style={{ width: `${Math.min((denylistTxs / threatsTotal) * 100, 100)}%` }}
              ></div>
            </div>
            <p className="text-[10px] text-[#6B7066] mt-1 font-mono">Explicit merchant domain filters</p>
          </div>

          {/* Budget caps */}
          <div className="p-3 console-card-subtle">
            <div className="flex items-center justify-between text-xs mb-1.5 font-bold font-sans">
              <span className="text-[#171916]">Budget Quota Breaches</span>
              <span className="font-mono text-[#2E7D4F] tabular-nums">{budgetTxs}</span>
            </div>
            <div className="w-full h-2 rounded-[3px] bg-[#E0E2DD] overflow-hidden">
              <div
                className="h-full bg-[#2E7D4F] rounded-[3px] transition-all duration-500"
                style={{ width: `${Math.min((budgetTxs / threatsTotal) * 100, 100)}%` }}
              ></div>
            </div>
            <p className="text-[10px] text-[#6B7066] mt-1 font-mono">Daily/monthly budget caps</p>
          </div>

        </div>
      </div>

      {/* Protocol Guarantee Note */}
      <div className="p-3 console-card-subtle flex items-start space-x-2.5 text-xs">
        <ShieldCheck className="w-4 h-4 text-[#2E7D4F] shrink-0 mt-0.5" />
        <div className="text-[#6B7066] text-[11px] font-sans">
          <span className="font-bold text-[#171916]">Synchronous Gatekeeping:</span> Evaluated prior to settlement header signature. Zero unapproved funds settle.
        </div>
      </div>

    </div>
  );
}




