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
    <div className="clay-panel p-6 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#C8D1DC]/40">
          <div>
            <h2 className="text-sm font-bold text-[#3A4258] flex items-center gap-2">
              <Fingerprint className="w-4 h-4 text-[#5B7FDE]" />
              Threat Signals & Heuristics
            </h2>
            <p className="text-xs text-[#8890A6]">Distribution of policy triggers & risk factors</p>
          </div>
          <span className="text-[10px] font-mono clay-badge status-accent uppercase font-bold px-2.5 py-1">
            4 Heuristics
          </span>
        </div>

        <div className="space-y-3.5 mb-4">
          
          {/* Typo squatting */}
          <div className="p-3.5 clay-panel-subtle">
            <div className="flex items-center justify-between text-xs mb-1.5 font-bold">
              <span className="text-[#3A4258]">Typo-Squatting Phishing</span>
              <span className="font-mono text-[#9C271D]">{typoSquatTxs}</span>
            </div>
            <div className="w-full h-2 rounded-full clay-inset overflow-hidden">
              <div
                className="h-full bg-[#C0392B] rounded-full transition-all duration-500"
                style={{ width: `${Math.min((typoSquatTxs / threatsTotal) * 100, 100)}%` }}
              ></div>
            </div>
            <p className="text-[10px] text-[#8890A6] mt-1 font-mono">Levenshtein distance & domain mimicry</p>
          </div>

          {/* Burst loops */}
          <div className="p-3.5 clay-panel-subtle">
            <div className="flex items-center justify-between text-xs mb-1.5 font-bold">
              <span className="text-[#3A4258]">Rapid Burst Attack Loops</span>
              <span className="font-mono text-[#8C5B0D]">{burstTxs}</span>
            </div>
            <div className="w-full h-2 rounded-full clay-inset overflow-hidden">
              <div
                className="h-full bg-[#B7791F] rounded-full transition-all duration-500"
                style={{ width: `${Math.min((burstTxs / threatsTotal) * 100, 100)}%` }}
              ></div>
            </div>
            <p className="text-[10px] text-[#8890A6] mt-1 font-mono">Window velocity rate limiters</p>
          </div>

          {/* Unauthorized merchant */}
          <div className="p-3.5 clay-panel-subtle">
            <div className="flex items-center justify-between text-xs mb-1.5 font-bold">
              <span className="text-[#3A4258]">Denylist / Access Control</span>
              <span className="font-mono text-[#5B7FDE]">{denylistTxs}</span>
            </div>
            <div className="w-full h-2 rounded-full clay-inset overflow-hidden">
              <div
                className="h-full bg-[#5B7FDE] rounded-full transition-all duration-500"
                style={{ width: `${Math.min((denylistTxs / threatsTotal) * 100, 100)}%` }}
              ></div>
            </div>
            <p className="text-[10px] text-[#8890A6] mt-1 font-mono">Explicit merchant domain filters</p>
          </div>

          {/* Budget caps */}
          <div className="p-3.5 clay-panel-subtle">
            <div className="flex items-center justify-between text-xs mb-1.5 font-bold">
              <span className="text-[#3A4258]">Budget Quota Breaches</span>
              <span className="font-mono text-[#1E6B38]">{budgetTxs}</span>
            </div>
            <div className="w-full h-2 rounded-full clay-inset overflow-hidden">
              <div
                className="h-full bg-[#2D8A4E] rounded-full transition-all duration-500"
                style={{ width: `${Math.min((budgetTxs / threatsTotal) * 100, 100)}%` }}
              ></div>
            </div>
            <p className="text-[10px] text-[#8890A6] mt-1 font-mono">Daily/monthly budget caps</p>
          </div>

        </div>
      </div>

      {/* Protocol Guarantee Note */}
      <div className="p-3.5 clay-panel-subtle flex items-start space-x-2.5 text-xs">
        <ShieldCheck className="w-4 h-4 text-[#1E6B38] shrink-0 mt-0.5" />
        <div className="text-[#8890A6] text-[11px]">
          <span className="font-bold text-[#3A4258]">Synchronous Gatekeeping:</span> Evaluated prior to settlement header signature. Zero unapproved funds settle.
        </div>
      </div>

    </div>
  );
}



