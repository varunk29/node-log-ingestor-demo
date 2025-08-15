import React from 'react';

function levelClass(level) {
  switch (level) {
    case 'error': return 'level-pill level-error';
    case 'warn': return 'level-pill level-warn';
    case 'info': return 'level-pill level-info';
    case 'debug': return 'level-pill level-debug';
    default: return 'level-pill';
  }
}

export default function LogItem({ log }) {
  const ts = new Date(log.timestamp);
  const tsStr = isNaN(ts) ? log.timestamp : ts.toLocaleString();
  return (
    <div className="log-item">
      <div data-label="Timestamp">{tsStr}</div>
      <div data-label="Level"><span className={levelClass(log.level)}>{log.level}</span></div>
      <div data-label="Message">{log.message}</div>
      <div data-label="Resource">{log.resourceId}</div>
      <div data-label="Trace/Span">{log.traceId} / {log.spanId}</div>
      <div data-label="Commit">{log.commit}</div>
    </div>
  );
}


