import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { schemeService } from '../services/schemeService';

const EIGHT_LANGUAGES = ['en', 'hi', 'gu', 'mr', 'bn', 'ta', 'te', 'kn'] as const;

export function SchemeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [scheme, setScheme] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const load = () => {
    if (!id) return;
    setLoading(true);
    schemeService
      .getSchemeById(id)
      .then((data) => {
        setScheme(data);
        setErrorMsg(null);
      })
      .catch((err) => setErrorMsg(err instanceof Error ? err.message : 'Failed to load scheme'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [id]);

  if (loading) return <p>Loading scheme details...</p>;
  if (errorMsg || !scheme) return <p style={{ color: '#b91c1c' }}>{errorMsg ?? 'Not found'}</p>;

  const translations = (scheme.scheme_translations as Array<{ language_code: string; review_status: string }>) ?? [];
  const status = String(scheme.status);

  const handleStatusChange = async (next: 'published' | 'suspended' | 'archived') => {
    if (!id) return;
    setActionMsg(null);
    try {
      await schemeService.updateLifecycleStatus(id, next);
      setActionMsg(`Status updated to ${next}.`);
      load();
    } catch (err) {
      setActionMsg(err instanceof Error ? err.message : 'Action failed');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 900 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <span style={{ fontSize: 12, fontWeight: 600, padding: '3px 8px', borderRadius: 6, background: '#dbeafe', color: '#1e40af' }}>
            {status.toUpperCase()} (v{String(scheme.version)})
          </span>
          <h1 style={{ fontSize: 24, marginTop: 6 }}>{String(scheme.scheme_name)}</h1>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {status === 'approved' && (
            <button onClick={() => void handleStatusChange('published')} style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: '#15803d', color: '#fff', fontWeight: 600 }}>
              Publish
            </button>
          )}
          {status === 'published' && (
            <button onClick={() => void handleStatusChange('suspended')} style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff' }}>
              Suspend
            </button>
          )}
          {status !== 'archived' && (
            <button onClick={() => void handleStatusChange('archived')} style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff' }}>
              Archive
            </button>
          )}
        </div>
      </div>

      {actionMsg && <div style={{ padding: 12, borderRadius: 8, background: '#f1f5f9', fontSize: 14 }}>{actionMsg}</div>}

      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 20 }}>
        <h2 style={{ fontSize: 16, marginBottom: 8 }}>Description</h2>
        <p style={{ fontSize: 14, color: '#334155' }}>{String(scheme.description)}</p>
      </div>

      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 20 }}>
        <h2 style={{ fontSize: 16, marginBottom: 12 }}>8-Language Translation Completion</h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {EIGHT_LANGUAGES.map((code) => {
            const found = translations.find((t) => t.language_code === code);
            return (
              <div key={code} style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 }}>
                <strong>{code.toUpperCase()}:</strong> {found ? found.review_status : 'Not translated'}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
