import React from 'react';
import SectionHeader from './SectionHeader';

const logs = [
  { id: 1, type: 'SYS_INIT', date: '2024-2028', message: 'DEPENDENCY_INJECTED: B.Tech in Electronics & Communication Engineering [IIIT Kota]' },
  { id: 2, type: 'INFO', date: '2025-09-01', message: 'Initiated Software Engineering journey. Core modules loaded.' },
  { id: 3, type: 'INFO', date: '2026-06-10', message: 'C++ Huffman Compression Web API & load balancer minimized payload by 45%.' },
  { id: 4, type: 'ERR', date: '2026-06-30', message: 'Authentication system failure [RESOLVED]: Patched JWT token expiration bug.' },
  { id: 5, type: 'INFO', date: '2026-07-19', message: 'Analyzed QueueCure project architecture and optimized Postgres indexing.' },
  { id: 6, type: 'INFO', date: '2026-08-27', message: 'Implemented React Polling Orchestrator for real-time state sync.' },
  { id: 7, type: 'WARN', date: '2026-08-28', message: 'High latency detected in worker nodes. Scaling up instance count.' },
  { id: 8, type: 'INFO', date: '2026-08-30', message: 'Successfully verified Codzer (Distributed Code Execution Engine) in Go.' },
];

const getTypeColor = (type) => {
  switch (type) {
    case 'INFO':
      return 'text-[#47A248] border-[#47A248]/40';
    case 'WARN':
      return 'text-[#D97706] border-[#D97706]/40';
    case 'ERR':
      return 'text-[#DC2626] border-[#DC2626]/40';
    case 'SYS_INIT':
      return 'text-[#00ADD8] border-[#00ADD8]/50 font-bold';
    default:
      return 'text-[#6E737D] border-[#222222]';
  }
};

const Logs = () => {
  return (
    <section
      id="logs"
      className="w-full flex flex-col"
    >
      <div data-cinema-inner className="w-full flex flex-col gap-2">
        <div data-logs-header className="w-full will-change-transform [&>div]:!mb-2">
          <SectionHeader id="06" title="LIVE_SERVER_LOGS" />
        </div>

        {/* Sequential zoom-out log stack (Step 5: Showreel reveal + fade-in/zoom-out entries) */}
        <div
          data-motion="award-stack"
          className="bg-[#050505] border border-[#222222] p-3.5 md:p-5 font-mono text-xs md:text-[13px] flex flex-col gap-2 overflow-hidden"
        >
          {logs.map((log, idx) => (
            <div
              key={log.id}
              data-motion-award
              data-log-entry={idx}
              className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 leading-snug border border-[#222222] bg-[#0E0E11] px-3.5 py-2 will-change-transform"
            >
              <span
                data-motion-badge
                className={`inline-block w-fit shrink-0 px-2 py-0.5 border text-[10px] tracking-wider ${getTypeColor(log.type)}`}
              >
                [{log.type}]
              </span>
              <span className="text-[#659AD2] shrink-0 text-xs">{log.date}</span>
              <span className="text-[#EDEDED]/85 break-words">{log.message}</span>
            </div>
          ))}
          <div
            data-log-footer
            className="flex items-center gap-2 pt-1.5 text-[10px] text-[#6E737D] will-change-transform"
          >
            <span className="w-2 h-3.5 bg-[#47A248] animate-pulse inline-block" />
            <span>STREAM_END // AWAITING_NEXT_EVENT</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Logs;
