import React from 'react';
import { Shield, RefreshCw, Layers } from 'lucide-react';

export default function Navbar({ isConnected, onRefresh }) {
  return (
    <header className="sticky top-0 z-40 px-4 sm:px-6 lg:px-8 py-3.5 bg-[#EAEFF5]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand */}
        <div className="flex items-center space-x-3.5">
          <div className="w-11 h-11 clay-panel flex items-center justify-center text-[#5B7FDE]">
            <Shield className="w-6 h-6 fill-[#5B7FDE]/20" />
          </div>
          <div>
            <div className="flex items-center space-x-2.5">
              <h1 className="text-base font-bold tracking-tight text-[#3A4258]">
                Agent Spend <span className="text-[#5B7FDE] font-semibold">Policy Guard</span>
              </h1>
              <span className="px-2.5 py-0.5 text-[10px] font-mono clay-badge status-accent uppercase tracking-wider">
                x402 protocol
              </span>
            </div>
            <p className="text-xs text-[#8890A6] hidden sm:block">
              Autonomous Agent Payment Interception & Rule Engine
            </p>
          </div>
        </div>

        {/* Status Indicators & Controls */}
        <div className="flex items-center space-x-4">
          <div className="hidden md:flex items-center space-x-3 text-xs text-[#8890A6] font-mono border-r border-[#C8D1DC] pr-4">
            <span className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#5B7FDE]" />
              Interceptor: <span className="text-[#3A4258] font-bold">Active</span>
            </span>
          </div>

          <div className={`px-3.5 py-1.5 rounded-[12px] text-xs font-mono flex items-center gap-2 clay-badge ${isConnected ? 'status-approved' : 'status-flagged'}`}>
            <span className={`w-2.5 h-2.5 rounded-full ${isConnected ? 'bg-[#2D8A4E] animate-pulse' : 'bg-[#B7791F]'}`}></span>
            <span className="text-[11px] font-bold">
              {isConnected ? 'LIVE WS' : 'POLLING'}
            </span>
          </div>

          <button
            onClick={onRefresh}
            className="px-4 py-2 clay-btn text-[#3A4258] hover:text-[#5B7FDE] text-xs font-semibold flex items-center gap-1.5"
            title="Refresh All Data"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#8890A6]" />
            <span className="hidden sm:inline">Sync</span>
          </button>
        </div>

      </div>
    </header>
  );
}



