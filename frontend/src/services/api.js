const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

function buildQuery(params) {
  const search = new URLSearchParams();
  if (params.level) search.set('level', params.level);
  if (params.message) search.set('message', params.message);
  if (params.resourceId) search.set('resourceId', params.resourceId);
  if (params.traceId) search.set('traceId', params.traceId);
  if (params.spanId) search.set('spanId', params.spanId);
  if (params.commit) search.set('commit', params.commit);
  if (params.timestampStart) search.set('timestamp_start', new Date(params.timestampStart).toISOString());
  if (params.timestampEnd) search.set('timestamp_end', new Date(params.timestampEnd).toISOString());
  return search.toString();
}

export async function fetchLogs(params, signal) {
  const qs = buildQuery(params);
  const res = await fetch(`${API_BASE_URL}/logs${qs ? `?${qs}` : ''}`, { signal });
  if (!res.ok) throw new Error('Failed to fetch logs');
  return res.json();
}

export async function postLog(log) {
  const res = await fetch(`${API_BASE_URL}/logs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(log)
  });
  if (!res.ok) throw new Error('Failed to create log');
  return res.json();
}


