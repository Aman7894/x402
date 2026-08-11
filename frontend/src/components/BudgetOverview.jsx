import React from 'react';
import { Wallet, AlertCircle } from 'lucide-react';

export default function BudgetOverview({ budgets = {}, policies = [] }) {
  return (
    <div className="clay-panel p-6 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#C8D1DC]/40">
          <div>
            <h2 className="text-sm font-bold text-[#3A4258] flex items-center gap-2">
              <Wallet className="w-4 h-4 text-[#5B7FDE]" />
              Agent Budget Quotas
            </h2>
            <p className="text-xs text-[#8890A6]">Real-time daily & monthly budget utilization</p>
          </div>
          <span className="text-[10px] font-mono clay-badge status-accent uppercase font-bold px-2.5 py-1">
            {policies.length} Ledgers
          </span>
        </div>

        <div className="space-y-4">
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
              <div key={policy.agent_id} className="p-4 clay-panel-subtle space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-[#3A4258]">{policy.agent_name}</h3>
                    <span className="text-[10px] font-mono text-[#5B7FDE] font-bold">{policy.agent_id}</span>
                  </div>
                  <div className="text-right text-[11px] font-mono">
                    <span className="text-[#8890A6]">Max/Tx: </span>
                    <span className="font-bold text-[#3A4258]">${policy.per_transaction_limit?.toFixed(2)}</span>
                  </div>
                </div>

                {/* Daily Progress */}
                <div>
                  <div className="flex justify-between text-[11px] mb-1.5 font-mono">
                    <span className="text-[#8890A6] flex items-center gap-1 font-sans font-semibold">
                      Daily Limit
                      {pctDaily > 80 && <AlertCircle className="w-3.5 h-3.5 text-[#B7791F]" />}
                    </span>
                    <span className="text-[#3A4258] font-bold">
                      ${b.daily_spent?.toFixed(2)} / <span className="text-[#8890A6] font-normal">${policy.daily_budget?.toFixed(2)}</span>
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full clay-inset overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        pctDaily >= 100
                          ? 'bg-[#C0392B]'
                          : pctDaily >= 75
                          ? 'bg-[#B7791F]'
                          : 'bg-[#2D8A4E]'
                      }`}
                      style={{ width: `${pctDaily}%` }}
                    ></div>
                  </div>
                </div>

                {/* Monthly Progress */}
                <div>
                  <div className="flex justify-between text-[11px] mb-1.5 font-mono">
                    <span className="text-[#8890A6] font-sans font-semibold">Monthly Quota</span>
                    <span className="text-[#3A4258] font-bold">
                      ${b.monthly_spent?.toFixed(2)} / <span className="text-[#8890A6] font-normal">${policy.monthly_budget?.toFixed(2)}</span>
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full clay-inset overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#5B7FDE] transition-all duration-500"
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



