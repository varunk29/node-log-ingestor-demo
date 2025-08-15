import React, { useCallback, useMemo, useState } from 'react';
import FilterBar from './components/FilterBar.jsx';
import LogList from './components/LogList.jsx';
import Analytics from './components/Analytics.jsx';
import useDebounce from './hooks/useDebounce.js';
import useLogs from './hooks/useLogs.js';

const initialFilters = {
  message: '',
  level: '',
  resourceId: '',
  timestampStart: '', 
  timestampEnd: '',
  traceId: '',
  spanId: '',
  commit: ''
};

export default function App() {
  const [filters, setFilters] = useState(initialFilters);
  const debouncedMessage = useDebounce(filters.message, 500);
  
  const effectiveFilters = useMemo(() => {
    if (debouncedMessage !== filters.message) {
      return { ...filters, message: debouncedMessage };
    }
    return filters;
  }, [filters, debouncedMessage]);
  
  const { logs, loading } = useLogs(effectiveFilters);

  const onClear = useCallback(() => setFilters(initialFilters), []);

  const isTyping = filters.message !== debouncedMessage;

  return (
    <div className="container">
      <h2 style={{ marginTop: 0 }}>Log Ingestion and Querying System</h2>
      <FilterBar filters={filters} setFilters={setFilters} onClear={onClear} isTyping={isTyping} />
      <LogList logs={logs} loading={loading} />
      <Analytics logs={logs} />
    </div>
  );
}


