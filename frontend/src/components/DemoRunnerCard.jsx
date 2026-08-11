import React, { useState, useEffect, useRef } from 'react';
import { Play, Terminal, Check, Loader2, Copy } from 'lucide-react';

export default function DemoRunnerCard({ onRunDemo, demoLogs = [] }) {
  const [isRunning, setIsRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const consoleRef = useRef(null);

  useEffect(() => {
    if (consoleRef.current) {
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
    }
  }, [demoLogs]);

  const handleStartDemo = async () => {
    setIsRunning(true);
    await onRunDemo();
    setTimeout(() => setIsRunning(false), 9000);
  };

  const copyConsoleLogs = () => {
    const text = demoLogs.map(l => `[${l.timestamp}] STEP ${l.step}: ${l.title} -> ${l.status}\n${JSON.stringify(l.data, null, 2)}`).join('\n\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="console-card p-5 flex flex-col h-full">
      
      {/* Console Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-[#E0E2DD]">
        <div>
          <h2 className="text-sm font-bold text-[#171916] font-display flex items-center gap-2">
            <Terminal className="w-4 h-4 text-[#1F5C4F]" />
            Live Demo Attack Suite
          </h2>
          <p className="text-xs text-[#6B7066] font-sans">Simulates 5 real-world payment attacks & spend policy edge-cases</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleStartDemo}
            disabled={isRunning}
            className={`px-4 py-2 text-xs font-semibold flex items-center gap-2 font-sans ${
              isRunning
                ? 'console-btn text-[#6B7066] cursor-not-allowed'
                : 'console-btn-primary'
            }`}
          >
            {isRunning ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                Executing Suite...
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                Run Demo Scenarios
              </>
            )}
          </button>
        </div>
      </div>

      {/* Terminal Viewport */}
      <div className="flex-1 console-card-subtle font-mono text-xs overflow-hidden flex flex-col min-h-[280px]">
        
        {/* Terminal Titlebar */}
        <div className="px-3.5 py-2 border-b border-[#E0E2DD] flex items-center justify-between text-[11px] text-[#6B7066] bg-[#FFFFFF]">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-[#B3402E] inline-block"></span>
            <span className="w-2 h-2 rounded-full bg-[#A87A1F] inline-block"></span>
            <span className="w-2 h-2 rounded-full bg-[#2E7D4F] inline-block"></span>
            <span className="ml-1 text-[#6B7066] font-mono text-[11px]">x402-execution-stream.log</span>
          </div>

          {demoLogs.length > 0 && (
            <button
              onClick={copyConsoleLogs}
              className="text-[#171916] hover:text-[#1F5C4F] flex items-center gap-1 text-[10px] console-btn px-2 py-0.5"
            >
              {copied ? <Check className="w-3 h-3 text-[#2E7D4F]" /> : <Copy className="w-3 h-3" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          )}
        </div>

        {/* Stream Log Body */}
        <div ref={consoleRef} className="flex-1 overflow-y-auto p-3.5 space-y-3 text-[#171916]">
          {demoLogs.length === 0 ? (
            <div className="text-[#6B7066] italic py-12 text-center text-xs font-sans">
              Click "Run Demo Scenarios" above to execute the 5-part policy evaluation test suite.
            </div>
          ) : (
            demoLogs.map((log, index) => (
              <div key={index} className="space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#6B7066] text-[11px] font-mono tabular-nums">
                    [{log.timestamp}] STEP {log.step}
                  </span>
                  <span className={`px-2 py-0.5 font-mono text-[10px] font-bold console-chip ${
                    log.status === 'ALLOW' || log.status === 'SUCCESS' ? 'chip-approved' :
                    log.status === 'BLOCK' ? 'chip-blocked' :
                    log.status === 'FLAG' ? 'chip-flagged' : 'chip-muted'
                  }`}>
                    {log.status}
                  </span>
                </div>
                <div className="text-[#171916] font-medium pl-2.5 border-l-2 border-[#1F5C4F] font-sans">
                  {log.title}
                </div>
                {log.data && (
                  <div className="p-2.5 rounded-[4px] bg-[#FFFFFF] border border-[#E0E2DD] text-[11px] text-[#171916] overflow-x-auto">
                    <pre className="font-mono text-[10px] leading-relaxed tabular-nums">
                      {JSON.stringify(log.data, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

      </div>

    </div>
  );
}




