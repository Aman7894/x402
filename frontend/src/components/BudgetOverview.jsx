import React from 'react';
import { Wallet, AlertCircle } from 'lucide-react';

export default function BudgetOverview({ budgets = {}, policies = [] }) {
  return (
    <div className="console-card p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E0E2DD]">
          <div>
            <h2 className="text-sm font-bold text-[#171916] font-display flex items-center gap-2">
              <Wallet className="w-4 h-4 text-[#1F5C4F]" />
              Agent Budget Quotas
            </h2>
            <p className="text-xs text-[#6B7066] font-sans">Real-time daily & monthly budget utilization</p>
          </div>
          <span className="px-2 py-0.5 console-chip chip-accent uppercase font-mono font-bold tabular-nums">
            {policies.length} Ledgers
          </span>
        </div>

        <div className="space-y-3.5">
          {policies.map((policy) => {
            const b = budgets[policy.agent_id] || {
              daily_spent: 0,
              daily_budget: policy.daily_budget,
              percentage_daily_used: 0,
              monthly_spent: 0,
              monthly_budget: policy.monthly_budget,
              percentage_monthly_used: 0
            };

            const pctDaily = Math.min(b.percentage_daily_used || 0, 100);
            const pctMonthly = Math.min(b.percentage_monthly_used || 0, 100);

            return (
              <div key={policy.agent_id} className="p-3.5 console-card-subtle space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-[#171916] font-sans">{policy.agent_name}</h3>
                    <span className="text-[10px] font-mono text-[#1F5C4F] font-bold tabular-nums">{policy.agent_id}</span>
                  </div>
                  <div className="text-right text-[11px] font-mono tabular-nums">
                    <span className="text-[#6B7066]">Max/Tx: </span>
                    <span className="font-bold text-[#171916]">${policy.per_transaction_limit?.toFixed(2)}</span>
                  </div>
                </div>

                {/* Daily Progress */}
                <div>
                  <div className="flex justify-between text-[11px] mb-1.5 font-mono tabular-nums">
                    <span className="text-[#6B7066] flex items-center gap-1 font-sans font-semibold">
                      Daily Limit
                      {pctDaily > 80 && <AlertCircle className="w-3.5 h-3.5 text-[#A87A1F]" />}
                    </span>
                    <span className="text-[#171916] font-bold">
                      ${b.daily_spent?.toFixed(2)} / <span className="text-[#6B7066] font-normal">${policy.daily_budget?.toFixed(2)}</span>
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-[3px] bg-[#E0E2DD] overflow-hidden">
                    <div
                      className={`h-full rounded-[3px] transition-all duration-500 ${
                        pctDaily >= 100
                          ? 'bg-[#B3402E]'
                          : pctDaily >= 75
                          ? 'bg-[#A87A1F]'
                          : 'bg-[#2E7D4F]'
                      }`}
                      style={{ width: `${pctDaily}%` }}
                    ></div>
                  </div>
                </div>

                {/* Monthly Progress */}
                <div>
                  <div className="flex justify-between text-[11px] mb-1.5 font-mono tabular-nums">
                    <span className="text-[#6B7066] font-sans font-semibold">Monthly Quota</span>
                    <span className="text-[#171916] font-bold">
                      ${b.monthly_spent?.toFixed(2)} / <span className="text-[#6B7066] font-normal">${policy.monthly_budget?.toFixed(2)}</span>
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-[3px] bg-[#E0E2DD] overflow-hidden">
                    <div
                      className="h-full rounded-[3px] bg-[#1F5C4F] transition-all duration-500"
                      style={{ width: `${pctMonthly}%` }}
                    ></div>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}




