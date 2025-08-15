function includesCaseInsensitive(haystack, needle) {
  return haystack.toLowerCase().includes(needle.toLowerCase());
}

export function parseLevelsParam(levelParam) {
  if (levelParam == null) return null;
  if (Array.isArray(levelParam)) {
    return levelParam.flatMap((v) => String(v).split(',')).map((v) => v.trim()).filter(Boolean);
  }
  return String(levelParam)
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
}

export function filterLogs(logs, params) {
  const {
    levels, 
    message,
    resourceId,
    timestampStart, 
    timestampEnd, 
    traceId,
    spanId,
    commit
  } = params;

  return logs.filter((log) => {
    if (levels && levels.length > 0 && !levels.includes(log.level)) return false;
    if (message && !includesCaseInsensitive(log.message, message)) return false;
    if (resourceId && log.resourceId !== resourceId) return false;
    if (traceId && log.traceId !== traceId) return false;
    if (spanId && log.spanId !== spanId) return false;
    if (commit && log.commit !== commit) return false;

    if (timestampStart || timestampEnd) {
      const ts = new Date(log.timestamp).getTime();
      if (Number.isNaN(ts)) return false;
      if (timestampStart && ts < timestampStart.getTime()) return false;
      if (timestampEnd && ts > timestampEnd.getTime()) return false;
    }

    return true;
  });
}


