import React, { useEffect, useState } from 'react';
import { getSupabaseClient } from '../services/supabase';

interface SupportRow {
  id: string;
  category: string;
  subject: string;
  status: string;
  created_at: string;
}

export function SupportRequestsPage() {
  const [rows, setRows] = useState<SupportRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    getSupabaseClient()
      .from('support_requests')
      .select('id, category, subject, status, created_at')
      .order('updated_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) setErrorMsg(error.message);
        else setRows((data ?? []) as SupportRow[]);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h1 style={{ fontSize: 24, marginBottom: 4 }}>Support & Consultation</h1>
        <p style={{ fontSize: 14, color: '#475569' }}>
          Manage citizen support requests. Internal notes are never visible to citizens.
        </p>
      </div>

      {loading && <p>Loading support requests...</p>}
      {errorMsg && <p style={{ color: '#b91c1c' }}>{errorMsg}</p>}

      {!loading && !errorMsg && (
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
                <th style={{ padding: 12 }}>Subject</th>
                <th style={{ padding: 12 }}>Category</th>
                <th style={{ padding: 12 }}>Status</th>
                <th style={{ padding: 12 }}>Created</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ padding: 20, color: '#64748b' }}>
                    No support requests found.
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: 12, fontWeight: 500 }}>{r.subject}</td>
                    <td style={{ padding: 12 }}>{r.category}</td>
                    <td style={{ padding: 12 }}>{r.status}</td>
                    <td style={{ padding: 12 }}>{new Date(r.created_at).toLocaleDateString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
