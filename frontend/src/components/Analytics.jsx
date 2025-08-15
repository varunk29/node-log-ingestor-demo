import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';

export default function Analytics({ logs }) {
  const data = useMemo(() => {
    const counts = { error: 0, warn: 0, info: 0, debug: 0 };
    for (const l of logs) {
      if (counts[l.level] !== undefined) counts[l.level] += 1;
    }
    return Object.entries(counts).map(([level, count]) => ({ level, count }));
  }, [logs]);

  return (
    <div className="panel analytics">
      <h3 style={{ marginTop: 0 }}>Logs by level</h3>
      <div style={{ width: '100%', height: 240 }}>
        <ResponsiveContainer>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis dataKey="level" stroke="#9ca3af" />
            <YAxis allowDecimals={false} stroke="#9ca3af" />
            <Tooltip contentStyle={{ background: '#0b1220', border: '1px solid #1f2937', color: '#e5e7eb' }} />
            <Bar dataKey="count" fill="#60a5fa" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}


