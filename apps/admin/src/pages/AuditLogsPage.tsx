import React, { useEffect, useState } from 'react';
import { adminService, AuditLogRecord } from '../services/adminService';

export function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    adminService
      .fetchAuditLogs(25)
      .then((data) => {
        if (mounted) setLogs(data);
      })
      .catch((err) => {
        if (mounted) setErrorMsg(err instanceof Error ? err.message : 'Unable to load audit logs');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h1 style={{ fontSize: 24, marginBottom: 4 }}>Audit Logs</h1>
        <p style={{ fontSize: 14, color: '#475569' }}>
          Immutable record of administrative actions.
        </p>
      </div>

      {loading && <p>Loading audit logs...</p>}
      {errorMsg && <p style={{ color: '#b91c1c' }}>{errorMsg}</p>}

      {!loading && !errorMsg && (
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
                <th style={{ padding: 12 }}>Timestamp</th>
                <th style={{ padding: 12 }}>Action</th>
                <th style={{ padding: 12 }}>Target Table</th>
                <th style={{ padding: 12 }}>Actor ID</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ padding: 20, color: '#64748b' }}>
                    No audit log entries yet.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: 12 }}>{new Date(log.created_at).toLocaleString()}</td>
                    <td style={{ padding: 12, fontWeight: 500 }}>{log.action}</td>
                    <td style={{ padding: 12 }}>{log.target_table}</td>
                    <td style={{ padding: 12, color: '#64748b' }}>{log.actor_id ?? 'system'}</td>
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
