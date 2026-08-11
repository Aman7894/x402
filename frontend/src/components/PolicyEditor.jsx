import React, { useState, useEffect } from 'react';
import { Sliders, Save, Check, X } from 'lucide-react';

export default function PolicyEditor({ policies = [], onSavePolicy }) {
  const [selectedAgentId, setSelectedAgentId] = useState(policies[0]?.agent_id || 'agent-001');
  const [formData, setFormData] = useState(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const activePolicy = policies.find(p => p.agent_id === selectedAgentId) || policies[0];

  useEffect(() => {
    if (activePolicy) {
      setFormData({ ...activePolicy });
    }
  }, [selectedAgentId, policies]);

  if (!formData) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSavePolicy(selectedAgentId, formData);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const addMerchantToAllowlist = (merchant) => {
    if (!merchant.trim()) return;
    if (!formData.merchant_allowlist.includes(merchant.trim())) {
      setFormData({
        ...formData,
        merchant_allowlist: [...formData.merchant_allowlist, merchant.trim()]
      });
    }
  };

  const removeMerchantFromAllowlist = (merchant) => {
    setFormData({
      ...formData,
      merchant_allowlist: formData.merchant_allowlist.filter(m => m !== merchant)
    });
  };

  return (
    <div className="clay-panel p-6 flex flex-col justify-between">
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-[#C8D1DC]/40">
          <div>
            <h2 className="text-sm font-bold text-[#3A4258] flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#5B7FDE]" />
              Policy Rules Configurator
            </h2>
            <p className="text-xs text-[#8890A6]">Configure thresholds, allowlists, and violation actions</p>
          </div>

          {/* Agent Selector */}
          <select
            value={selectedAgentId}
            onChange={(e) => setSelectedAgentId(e.target.value)}
            className="clay-input px-3.5 py-2 text-xs text-[#3A4258] font-mono font-bold"
          >
            {policies.map((p) => (
              <option key={p.agent_id} value={p.agent_id} className="bg-[#F3F6FA] text-[#3A4258]">
                {p.agent_name} ({p.agent_id})
              </option>
            ))}
          </select>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Limits Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] text-[#8890A6] mb-1 font-bold">Per-Tx Cap ($)</label>
              <input
                type="number"
                step="0.01"
                value={formData.per_transaction_limit}
                onChange={(e) => setFormData({ ...formData, per_transaction_limit: parseFloat(e.target.value) || 0 })}
                className="w-full clay-input px-3.5 py-2.5 text-xs font-mono text-[#3A4258] font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#8890A6] mb-1 font-bold">Daily Budget ($)</label>
              <input
                type="number"
                step="0.01"
                value={formData.daily_budget}
                onChange={(e) => setFormData({ ...formData, daily_budget: parseFloat(e.target.value) || 0 })}
                className="w-full clay-input px-3.5 py-2.5 text-xs font-mono text-[#3A4258] font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#8890A6] mb-1 font-bold">Monthly Quota ($)</label>
              <input
                type="number"
                step="0.01"
                value={formData.monthly_budget}
                onChange={(e) => setFormData({ ...formData, monthly_budget: parseFloat(e.target.value) || 0 })}
                className="w-full clay-input px-3.5 py-2.5 text-xs font-mono text-[#3A4258] font-bold"
              />
            </div>
          </div>

          {/* Frequency & Risk Cutoff */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] text-[#8890A6] mb-1 font-bold">Max Frequency</label>
              <input
                type="number"
                value={formData.frequency_limit_count}
                onChange={(e) => setFormData({ ...formData, frequency_limit_count: parseInt(e.target.value) || 0 })}
                className="w-full clay-input px-3.5 py-2.5 text-xs font-mono text-[#3A4258] font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#8890A6] mb-1 font-bold">Window (Secs)</label>
              <input
                type="number"
                value={formData.frequency_window_seconds}
                onChange={(e) => setFormData({ ...formData, frequency_window_seconds: parseInt(e.target.value) || 0 })}
                className="w-full clay-input px-3.5 py-2.5 text-xs font-mono text-[#3A4258] font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#8890A6] mb-1 font-bold">Risk Cutoff (0-1)</label>
              <input
                type="number"
                step="0.05"
                min="0.1"
                max="1.0"
                value={formData.risk_threshold}
                onChange={(e) => setFormData({ ...formData, risk_threshold: parseFloat(e.target.value) || 0 })}
                className="w-full clay-input px-3.5 py-2.5 text-xs font-mono text-[#8C5B0D] font-bold"
              />
            </div>
          </div>

          {/* Action on Violation */}
          <div>
            <label className="block text-[11px] text-[#8890A6] mb-1 font-bold">Action on High Risk Violation</label>
            <select
              value={formData.action_on_violation}
              onChange={(e) => setFormData({ ...formData, action_on_violation: e.target.value })}
              className="w-full clay-input px-3.5 py-2.5 text-xs text-[#3A4258] font-bold"
            >
              <option value="block" className="bg-[#F3F6FA]">BLOCK (HTTP 403 Forbidden)</option>
              <option value="flag_for_review" className="bg-[#F3F6FA]">FLAG FOR REVIEW (HTTP 202 Accepted)</option>
              <option value="allow_with_warning" className="bg-[#F3F6FA]">ALLOW WITH WARNING (HTTP 200 OK)</option>
            </select>
          </div>

          {/* Merchant Allowlist Tag Input */}
          <div>
            <label className="block text-[11px] text-[#8890A6] mb-1 font-bold">Merchant Allowlist</label>
            <div className="flex flex-wrap gap-2 p-2.5 clay-inset min-h-[46px] items-center">
              {formData.merchant_allowlist.map((m) => (
                <span key={m} className="px-3 py-1 clay-badge status-accent text-[11px] font-mono font-bold flex items-center gap-1.5">
                  {m}
                  <button
                    type="button"
                    onClick={() => removeMerchantFromAllowlist(m)}
                    className="hover:text-[#9C271D] text-[#8890A6]"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <input
                type="text"
                placeholder="+ Add domain (press Enter)"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addMerchantToAllowlist(e.target.value);
                    e.target.value = '';
                  }
                }}
                className="bg-transparent text-xs text-[#3A4258] placeholder-[#8890A6] focus:outline-none px-2 py-1 flex-1 min-w-[140px]"
              />
            </div>
          </div>

          {/* Submit Action */}
          <div className="flex items-center justify-between pt-2">
            {savedSuccess ? (
              <span className="text-xs text-[#1E6B38] flex items-center gap-1 font-bold">
                <Check className="w-4 h-4" /> Rule Set Saved Live
              </span>
            ) : (
              <span className="text-[11px] text-[#8890A6]">Evaluated in real-time</span>
            )}

            <button
              type="submit"
              className="px-5 py-2.5 clay-btn-primary text-xs font-bold flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" /> Save Rules
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}



