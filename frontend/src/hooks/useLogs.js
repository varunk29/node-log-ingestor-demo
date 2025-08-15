import { useEffect, useMemo, useRef, useState } from 'react';
import { fetchLogs } from '../services/api.js';
import { io } from 'socket.io-client';

const DEFAULT_BACKEND = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

export default function useLogs(filters) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const socketRef = useRef(null);
  const abortControllerRef = useRef(null);

  // Only trigger API call if filters actually changed (excluding empty strings)
  const params = useMemo(() => {
    const cleanFilters = {};
    Object.entries(filters).forEach(([key, value]) => {
      if (value && value.trim() !== '') {
        cleanFilters[key] = value;
      }
    });
    return cleanFilters;
  }, [filters]);

  useEffect(() => {
    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    abortControllerRef.current = new AbortController();
    let cancelled = false;
    
    setLoading(true);
    fetchLogs(params, abortControllerRef.current.signal)
      .then((data) => { 
        if (!cancelled && !abortControllerRef.current.signal.aborted) {
          setLogs(data); 
        }
      })
      .catch((error) => { 
        if (!cancelled && !abortControllerRef.current.signal.aborted && error.name !== 'AbortError') {
          setLogs([]); 
        }
      })
      .finally(() => { 
        if (!cancelled && !abortControllerRef.current.signal.aborted) {
          setLoading(false); 
        }
      });
    
    return () => { 
      cancelled = true;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [JSON.stringify(params)]); 

  useEffect(() => {
    const socket = io(DEFAULT_BACKEND, { transports: ['websocket'] });
    socketRef.current = socket;
    socket.on('log_created', (log) => {
      const withinTime = (() => {
        if (!filters.timestampStart && !filters.timestampEnd) return true;
        const ts = new Date(log.timestamp).getTime();
        if (Number.isNaN(ts)) return false;
        if (filters.timestampStart && ts < new Date(filters.timestampStart).getTime()) return false;
        if (filters.timestampEnd && ts > new Date(filters.timestampEnd).getTime()) return false;
        return true;
      })();
      const levelMatch = !filters.level || log.level === filters.level;
      const messageMatch = !filters.message || log.message.toLowerCase().includes(filters.message.toLowerCase());
      const resourceMatch = !filters.resourceId || log.resourceId === filters.resourceId;
      const traceMatch = !filters.traceId || log.traceId === filters.traceId;
      const spanMatch = !filters.spanId || log.spanId === filters.spanId;
      const commitMatch = !filters.commit || log.commit === filters.commit;
      if (withinTime && levelMatch && messageMatch && resourceMatch && traceMatch && spanMatch && commitMatch) {
        setLogs((prev) => [log, ...prev].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)));
      }
    });
    return () => {
      socket.disconnect();
    };
  }, [filters]);

  return { logs, loading, setLogs };
}


