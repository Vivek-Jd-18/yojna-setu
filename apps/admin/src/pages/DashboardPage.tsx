import React, { useEffect, useState } from 'react';
import { adminService, DashboardMetrics } from '../services/adminService';

export function DashboardPage() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    adminService
      .fetchDashboardMetrics()
      .then((data) => {
        if (mounted) setMetrics(data);
      })
      .catch((err) => {
        if (mounted) {
          setErrorMsg(err instanceof Error ? err.message : 'Unable to load metrics');
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const cards = metrics
    ? [
        { label: 'Registered Users', value: metrics.total_users },
        { label: 'Family Profiles', value: metrics.total_family_members },
        { label: 'Total Schemes', value: metrics.total_schemes },
        { label: 'Published Schemes', value: metrics.published_schemes },
        { label: 'Draft Schemes', value: metrics.draft_schemes },
        { label: 'Awaiting Review', value: metrics.under_review_schemes },
        { label: 'Open Support Requests', value: metrics.open_support_requests },
      ]
    : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h1 style={{ fontSize: 24, marginBottom: 4 }}>Dashboard Overview</h1>
        <p style={{ fontSize: 14, color: '#475569' }}>
          Live platform metrics from Supabase.
        </p>
      </div>

      {loading && <p style={{ fontSize: 14, color: '#475569' }}>Loading metrics...</p>}

      {errorMsg && (
        <div style={{ padding: 14, borderRadius: 8, background: '#fee2e2', color: '#b91c1c', fontSize: 14 }}>
          {errorMsg}
        </div>
      )}

      {!loading && !errorMsg && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
          {cards.map((card) => (
            <div
              key={card.label}
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: 12,
                padding: 20,
              }}
            >
              <div style={{ fontSize: 13, color: '#475569', marginBottom: 8 }}>{card.label}</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: '#0f172a' }}>{card.value}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
