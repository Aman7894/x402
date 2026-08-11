import React from 'react';
import { Shield, RefreshCw, Layers } from 'lucide-react';

export default function Navbar({ isConnected, onRefresh }) {
  return (
    <header className="sticky top-0 z-40 px-4 sm:px-6 lg:px-8 py-3.5 bg-[#1F5C4F] text-white border-b border-[#184A3F]">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand */}
        <div className="flex items-center space-x-3.5">
          <div className="w-9 h-9 bg-white/10 rounded-[6px] border border-white/20 flex items-center justify-center text-white">
            <Shield className="w-5 h-5 fill-white/20" />
          </div>
          <div>
            <div className="flex items-center space-x-2.5">
              <h1 className="text-base font-bold tracking-tight text-white font-sans">
                Agent Spend <span className="text-[#DCE6E1] font-normal">Policy Guard</span>
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-mono bg-[#184A3F] text-[#DCE6E1] rounded-[4px] border border-white/10 uppercase tracking-wider">
                x402 protocol
              </span>
            </div>
            <p className="text-xs text-[#DCE6E1]/80 hidden sm:block font-sans">
              Autonomous Agent Payment Interception & Rule Engine
            </p>
          </div>
        </div>

        {/* Status Indicators & Controls */}
        <div className="flex items-center space-x-4">
          <div className="hidden md:flex items-center space-x-3 text-xs text-[#DCE6E1]/90 font-mono border-r border-white/15 pr-4">
            <span className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#DCE6E1]" />
              Interceptor: <span className="text-white font-bold">Active</span>
            </span>
          </div>

          <div className={`px-3 py-1 rounded-[4px] text-xs font-mono flex items-center gap-2 border ${isConnected ? 'bg-[#F0F7F2] text-[#2E7D4F] border-[#BEE3CB]' : 'bg-[#FAF5EB] text-[#A87A1F] border-[#F3E2C4]'}`}>
            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-[#2E7D4F] animate-pulse' : 'bg-[#A87A1F]'}`}></span>
            <span className="text-[11px] font-bold">
              {isConnected ? 'LIVE WS' : 'POLLING'}
            </span>
          </div>

          <button
            onClick={onRefresh}
            className="px-3.5 py-1.5 bg-[#184A3F] hover:bg-[#123931] active:bg-[#0E2E27] text-white rounded-[6px] border border-white/20 text-xs font-sans font-medium flex items-center gap-1.5 transition-colors"
            title="Refresh All Data"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#DCE6E1]" />
            <span className="hidden sm:inline">Sync</span>
          </button>
        </div>

      </div>
    </header>
  );
}




