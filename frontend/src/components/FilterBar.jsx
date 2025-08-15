import React from 'react';

export default function FilterBar({ filters, setFilters, onClear, isTyping }) {
  const set = (key) => (e) => setFilters((prev) => ({ ...prev, [key]: e.target.value }));
  const setDate = (key) => (e) => setFilters((prev) => ({ ...prev, [key]: e.target.value }));

  return (
    <div className="panel">
      <div className="filter-bar">
        <div>
          <label>Message {isTyping && <span style={{ color: '#60a5fa', fontSize: '10px' }}>(typing...)</span>}</label>
          <input placeholder="Search message..." value={filters.message} onChange={set('message')} />
        </div>
        <div>
          <label>Level</label>
          <select value={filters.level} onChange={set('level')}>
            <option value="">All</option>
            <option value="error">error</option>
            <option value="warn">warn</option>
            <option value="info">info</option>
            <option value="debug">debug</option>
          </select>
        </div>
        <div>
          <label>Resource ID</label>
          <input placeholder="server-1234" value={filters.resourceId} onChange={set('resourceId')} />
        </div>
        <div>
          <label>From</label>
          <input type="datetime-local" value={filters.timestampStart} onChange={setDate('timestampStart')} />
        </div>
        <div>
          <label>To</label>
          <input type="datetime-local" value={filters.timestampEnd} onChange={setDate('timestampEnd')} />
        </div>
        <div>
          <label>Trace ID</label>
          <input placeholder="abc-xyz-123" value={filters.traceId} onChange={set('traceId')} />
        </div>
        <div>
          <label>Span ID</label>
          <input placeholder="span-456" value={filters.spanId} onChange={set('spanId')} />
        </div>
        <div>
          <label>Commit</label>
          <input placeholder="5e5342f" value={filters.commit} onChange={set('commit')} />
        </div>
        <div>
          <button className="btn" onClick={onClear}>Clear</button>
        </div>
      </div>
    </div>
  );
}


