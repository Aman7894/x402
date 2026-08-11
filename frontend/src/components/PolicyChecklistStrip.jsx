import React from 'react';
import { CheckCircle2, XCircle, Minus } from 'lucide-react';

export default function PolicyChecklistStrip({ transaction }) {
  // Extract per-rule results from validator_details if available, else derive from decision / reasons
  const getRuleStatus = (ruleKey) => {
    if (!transaction) return { state: 'IDLE', label: 'Idle' };

    const details = transaction.validator_details || [];
    const reasons = (transaction.reasons || []).join(' ').toLowerCase();

    if (ruleKey === 'budget') {
      const v = details.find(d => d.validator_name?.toLowerCase().includes('budget'));
      if (v) return { state: v.passed ? 'PASS' : 'FAIL', label: v.passed ? 'Budget Pass' : 'Cap Exceeded' };
      const failed = reasons.includes('budget') || reasons.includes('limit');
      return { state: failed ? 'FAIL' : 'PASS', label: failed ? 'Cap Exceeded' : 'Budget Pass' };
    }

    if (ruleKey === 'allowlist') {
      const v = details.find(d => d.validator_name?.toLowerCase().includes('merchant') || d.validator_name?.toLowerCase().includes('allow'));
      if (v) return { state: v.passed ? 'PASS' : 'FAIL', label: v.passed ? 'Domain Allowed' : 'Domain Blocked' };
      const failed = reasons.includes('allowlist') || reasons.includes('unauthorized') || reasons.includes('typo') || reasons.includes('mimic');
      return { state: failed ? 'FAIL' : 'PASS', label: failed ? 'Domain Blocked' : 'Domain Allowed' };
    }

    if (ruleKey === 'frequency') {
      const v = details.find(d => d.validator_name?.toLowerCase().includes('frequency'));
      if (v) return { state: v.passed ? 'PASS' : 'FAIL', label: v.passed ? 'Rate Normal' : 'Burst Loop' };
      const failed = reasons.includes('frequency') || reasons.includes('burst') || reasons.includes('rapid');
      return { state: failed ? 'FAIL' : 'PASS', label: failed ? 'Burst Loop' : 'Rate Normal' };
    }

    if (ruleKey === 'risk') {
      const v = details.find(d => d.validator_name?.toLowerCase().includes('risk'));
      if (v) return { state: v.passed ? 'PASS' : 'FAIL', label: v.passed ? `Risk ${transaction.risk_score?.toFixed(2)}` : `Risk High (${transaction.risk_score?.toFixed(2)})` };
      const failed = (transaction.risk_score || 0) >= 0.7 || reasons.includes('risk');
      return { state: failed ? 'FAIL' : 'PASS', label: failed ? `Risk ${transaction.risk_score?.toFixed(2)}` : `Risk ${transaction.risk_score?.toFixed(2)}` };
    }

    return { state: 'PASS', label: 'Verified' };
  };

  const rules = [
    { key: 'budget', name: 'Budget Quota' },
    { key: 'allowlist', name: 'Merchant Allowlist' },
    { key: 'frequency', name: 'Frequency Cap' },
    { key: 'risk', name: 'Risk Score' },
  ];

  return (
    <div className="console-card-subtle p-2.5 mb-3.5 flex flex-col sm:flex-row items-stretch gap-2 font-mono">
      <div className="text-[10px] uppercase font-bold text-[#6B7066] flex items-center pr-2 sm:border-r border-[#E0E2DD] shrink-0 font-sans tracking-wide">
        Rule Circuit Panel
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 flex-1">
        {rules.map((rule) => {
          const res = getRuleStatus(rule.key);
          const isPass = res.state === 'PASS';
          const isFail = res.state === 'FAIL';
          const isIdle = res.state === 'IDLE';

          return (
            <div
              key={rule.key}
              className={`px-2.5 py-1.5 rounded-[4px] border flex items-center justify-between text-[11px] transition-all ${
                isPass
                  ? 'bg-[#F0F7F2] border-[#BEE3CB] text-[#2E7D4F]'
                  : isFail
                  ? 'bg-[#FAF0EE] border-[#F4C7C1] text-[#B3402E]'
                  : 'bg-[#FFFFFF] border-[#E0E2DD] text-[#6B7066]'
              }`}
            >
              <div className="truncate pr-1">
                <span className="block text-[9px] uppercase tracking-tight text-[#6B7066] font-sans font-semibold truncate">
                  {rule.name}
                </span>
                <span className="font-bold text-[10px] truncate block">
                  {res.label}
                </span>
              </div>

              {isPass && <CheckCircle2 className="w-3.5 h-3.5 text-[#2E7D4F] shrink-0" />}
              {isFail && <XCircle className="w-3.5 h-3.5 text-[#B3402E] shrink-0" />}
              {isIdle && <Minus className="w-3.5 h-3.5 text-[#6B7066] shrink-0" />}
            </div>
          );
        })}
      </div>
    </div>
  );
}
