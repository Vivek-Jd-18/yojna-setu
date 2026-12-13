import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import {
  SchemeListItem,
  schemeService,
  SchemeWorkflowStatus,
} from '../services/schemeService';

export function SchemesListPage({
  defaultStatus = '',
  title = 'All Government Schemes',
}: {
  defaultStatus?: SchemeWorkflowStatus | '';
  title?: string;
}) {
  const [items, setItems] = useState<SchemeListItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState<'central' | 'state' | ''>('');
  const [status, setStatus] = useState<SchemeWorkflowStatus | ''>(defaultStatus);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setStatus(defaultStatus);
    setPage(1);
  }, [defaultStatus]);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    schemeService
      .listSchemes({ search, level, status, page, pageSize: 20 })
      .then((res) => {
        if (mounted) {
          setItems(res.items);
          setTotalCount(res.totalCount);
          setErrorMsg(null);
        }
      })
      .catch((err) => {
        if (mounted) {
          setErrorMsg(err instanceof Error ? err.message : 'Failed to load schemes');
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [search, level, status, page]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24 }}>{title}</h1>
          <p style={{ fontSize: 13, color: '#475569' }}>Total: {totalCount}</p>
        </div>
        <Link
          to="/schemes/new"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '10px 16px',
            borderRadius: 8,
            background: '#15803d',
            color: '#ffffff',
            textDecoration: 'none',
            fontWeight: 600,
            fontSize: 14,
          }}
        >
          <Plus size={16} />
          <span>Add New Scheme</span>
        </Link>
      </div>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <input
          type="search"
          placeholder="Search by scheme name..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', minWidth: 240 }}
        />
        <select
          value={level}
          onChange={(e) => {
            setLevel(e.target.value as 'central' | 'state' | '');
            setPage(1);
          }}
          style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1' }}
        >
          <option value="">All Levels</option>
          <option value="central">Central</option>
          <option value="state">State</option>
        </select>
        {!defaultStatus && (
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as SchemeWorkflowStatus | '');
              setPage(1);
            }}
            style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1' }}
          >
            <option value="">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="submitted_for_review">Submitted for Review</option>
            <option value="changes_requested">Changes Requested</option>
            <option value="approved">Approved</option>
            <option value="published">Published</option>
            <option value="suspended">Suspended</option>
            <option value="archived">Archived</option>
          </select>
        )}
      </div>

      {loading && <p>Loading schemes...</p>}
      {errorMsg && <p style={{ color: '#b91c1c' }}>{errorMsg}</p>}

      {!loading && !errorMsg && (
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
                <th style={{ padding: 12 }}>Scheme Name</th>
                <th style={{ padding: 12 }}>Level</th>
                <th style={{ padding: 12 }}>Category</th>
                <th style={{ padding: 12 }}>Status</th>
                <th style={{ padding: 12 }}>Updated</th>
                <th style={{ padding: 12 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: 20, color: '#64748b' }}>
                    No schemes found matching the current filters.
                  </td>
                </tr>
              ) : (
                items.map((s) => (
                  <tr key={s.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: 12, fontWeight: 500 }}>{s.scheme_name}</td>
                    <td style={{ padding: 12, textTransform: 'capitalize' }}>{s.scheme_level}</td>
                    <td style={{ padding: 12 }}>{s.scheme_categories?.name ?? '—'}</td>
                    <td style={{ padding: 12 }}>
                      <span style={{ padding: '3px 8px', borderRadius: 6, background: '#f1f5f9', fontSize: 12, fontWeight: 600 }}>
                        {s.status}
                      </span>
                    </td>
                    <td style={{ padding: 12 }}>{new Date(s.updated_at).toLocaleDateString()}</td>
                    <td style={{ padding: 12 }}>
                      <Link to={`/schemes/${s.id}`} style={{ color: '#1d4ed8', fontWeight: 500 }}>
                        View
                      </Link>
                    </td>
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
