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
    <div className="clay-panel p-6 flex flex-col h-full">
      
      {/* Console Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-[#C8D1DC]/40">
        <div>
          <h2 className="text-sm font-bold text-[#3A4258] flex items-center gap-2">
            <Terminal className="w-4 h-4 text-[#5B7FDE]" />
            Live Demo Attack Suite
          </h2>
          <p className="text-xs text-[#8890A6]">Simulates 5 real-world payment attacks & spend policy edge-cases</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleStartDemo}
            disabled={isRunning}
            className={`px-4 py-2.5 text-xs font-bold flex items-center gap-2 ${
              isRunning
                ? 'clay-btn text-[#8890A6] cursor-not-allowed'
                : 'clay-btn-primary'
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
      <div className="flex-1 clay-inset font-mono text-xs overflow-hidden flex flex-col min-h-[280px]">
        
        {/* Terminal Titlebar */}
        <div className="px-4 py-2.5 border-b border-[#C8D1DC]/40 flex items-center justify-between text-[11px] text-[#8890A6] bg-[#F3F6FA]/50">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F3897F] inline-block shadow-sm"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-[#F5C56B] inline-block shadow-sm"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-[#7FD99A] inline-block shadow-sm"></span>
            <span className="ml-1 text-[#5A6278] font-mono text-[11px]">x402-execution-stream.log</span>
          </div>

          {demoLogs.length > 0 && (
            <button
              onClick={copyConsoleLogs}
              className="text-[#3A4258] hover:text-[#5B7FDE] flex items-center gap-1 text-[10px] clay-btn px-2.5 py-1"
            >
              {copied ? <Check className="w-3 h-3 text-[#2D8A4E]" /> : <Copy className="w-3 h-3" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          )}
        </div>

        {/* Stream Log Body */}
        <div ref={consoleRef} className="flex-1 overflow-y-auto p-4 space-y-3 text-[#3A4258]">
          {demoLogs.length === 0 ? (
            <div className="text-[#8890A6] italic py-12 text-center text-xs">
              Click "Run Demo Scenarios" above to execute the 5-part policy evaluation test suite.
            </div>
          ) : (
            demoLogs.map((log, index) => (
              <div key={index} className="space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#8890A6] text-[11px]">
                    [{log.timestamp}] STEP {log.step}
                  </span>
                  <span className={`px-2.5 py-0.5 font-mono text-[10px] font-bold clay-badge ${
                    log.status === 'ALLOW' || log.status === 'SUCCESS' ? 'status-approved' :
                    log.status === 'BLOCK' ? 'status-blocked' :
                    log.status === 'FLAG' ? 'status-flagged' : 'status-muted'
                  }`}>
                    {log.status}
                  </span>
                </div>
                <div className="text-[#3A4258] font-medium pl-2.5 border-l-2 border-[#5B7FDE]">
                  {log.title}
                </div>
                {log.data && (
                  <div className="p-3 rounded-[12px] bg-[#F8FAFC] border border-[#C8D1DC]/40 text-[11px] text-[#3A4258] overflow-x-auto shadow-inner">
                    <pre className="font-mono text-[10px] leading-relaxed">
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



