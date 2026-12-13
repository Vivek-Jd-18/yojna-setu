import React, { useEffect, useState } from 'react';
import { getSupabaseClient } from '../services/supabase';

interface BlogRow {
  id: string;
  title: string;
  category: string;
  status: string;
  updated_at: string;
}

export function BlogsAdminPage() {
  const [rows, setRows] = useState<BlogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    getSupabaseClient()
      .from('blog_articles')
      .select('id, title, category, status, updated_at')
      .order('updated_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) setErrorMsg(error.message);
        else setRows((data ?? []) as BlogRow[]);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h1 style={{ fontSize: 24, marginBottom: 4 }}>Blogs & Awareness Articles</h1>
        <p style={{ fontSize: 14, color: '#475569' }}>
          Manage editorial awareness articles and 8-language translations.
        </p>
      </div>

      {loading && <p>Loading articles...</p>}
      {errorMsg && <p style={{ color: '#b91c1c' }}>{errorMsg}</p>}

      {!loading && !errorMsg && (
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
                <th style={{ padding: 12 }}>Title</th>
                <th style={{ padding: 12 }}>Category</th>
                <th style={{ padding: 12 }}>Status</th>
                <th style={{ padding: 12 }}>Updated</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ padding: 20, color: '#64748b' }}>
                    No articles created yet.
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: 12, fontWeight: 500 }}>{r.title}</td>
                    <td style={{ padding: 12 }}>{r.category}</td>
                    <td style={{ padding: 12 }}>{r.status}</td>
                    <td style={{ padding: 12 }}>{new Date(r.updated_at).toLocaleDateString()}</td>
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
