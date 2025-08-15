import React from 'react';
import LogItem from './LogItem.jsx';

export default function LogList({ logs, loading }) {
  return (
    <div className="panel results">
      <div className="list-header">
        <div>Timestamp</div>
        <div>Level</div>
        <div>Message</div>
        <div>Resource</div>
        <div>Trace / Span</div>
        <div>Commit</div>
      </div>
      {loading && <div className="list-empty">Loading...</div>}
      {!loading && logs.length === 0 && <div className="list-empty">No logs match your filters.</div>}
      {!loading && logs.map((log, idx) => (
        <LogItem key={`${log.timestamp}-${log.traceId}-${log.spanId}-${idx}`} log={log} />
      ))}
    </div>
  );
}


