import React, { useEffect, useState } from 'react';
import { getSupabaseClient } from '../services/supabase';

export function AnalyticsPage() {
  const [metrics, setMetrics] = useState<Record<string, number> | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    getSupabaseClient()
      .rpc('get_phase11_analytics')
      .then(({ data, error }) => {
        if (error) setErrorMsg(error.message);
        else setMetrics(data as Record<string, number>);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h1 style={{ fontSize: 24, marginBottom: 4 }}>Platform Analytics</h1>
        <p style={{ fontSize: 14, color: '#475569' }}>
          Privacy-preserving aggregate metrics from Supabase (no raw personal data exposed).
        </p>
      </div>

      {loading && <p>Loading analytics...</p>}
      {errorMsg && <p style={{ color: '#b91c1c' }}>{errorMsg}</p>}

      {!loading && !errorMsg && metrics && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
          {Object.entries(metrics).map(([key, value]) => (
            <div key={key} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 20 }}>
              <div style={{ fontSize: 13, color: '#475569', textTransform: 'capitalize', marginBottom: 6 }}>
                {key.replace(/_/g, ' ')}
              </div>
              <div style={{ fontSize: 28, fontWeight: 700, color: '#0f172a' }}>{value}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
