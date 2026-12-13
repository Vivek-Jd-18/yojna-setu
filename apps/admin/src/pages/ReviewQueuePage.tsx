import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SchemeListItem, schemeService } from '../services/schemeService';

export function ReviewQueuePage() {
  const [items, setItems] = useState<SchemeListItem[]>([]);
  const [comments, setComments] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  const loadQueue = () => {
    setLoading(true);
    schemeService
      .listSchemes({ status: 'submitted_for_review', page: 1, pageSize: 25 })
      .then((res) => setItems(res.items))
      .catch((err) => setMessage(err instanceof Error ? err.message : 'Failed to load queue'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const handleDecision = async (id: string, decision: 'approved' | 'changes_requested') => {
    setMessage(null);
    const note = comments[id] ?? '';
    if (!note.trim()) {
      setMessage('Review comments are mandatory.');
      return;
    }
    try {
      await schemeService.reviewScheme(id, decision, note);
      setMessage(`Scheme ${decision}.`);
      loadQueue();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Review action failed');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h1 style={{ fontSize: 24 }}>Review Queue</h1>
      {message && <div style={{ padding: 12, borderRadius: 8, background: '#f1f5f9', fontSize: 14 }}>{message}</div>}
      {loading && <p>Loading submitted schemes...</p>}
      {!loading && items.length === 0 && (
        <div style={{ padding: 24, background: '#ffffff', borderRadius: 12, border: '1px solid #e2e8f0', color: '#64748b' }}>
          No schemes currently awaiting review.
        </div>
      )}
      {items.map((item) => (
        <div key={item.id} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: 16 }}>{item.scheme_name}</strong>
            <Link to={`/schemes/${item.id}`} style={{ color: '#1d4ed8', fontSize: 14 }}>Inspect Details</Link>
          </div>
          <input
            placeholder="Mandatory review comments..."
            value={comments[item.id] ?? ''}
            onChange={(e) => setComments((prev) => ({ ...prev, [item.id]: e.target.value }))}
            style={{ padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }}
          />
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => void handleDecision(item.id, 'approved')} style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: '#15803d', color: '#fff', fontWeight: 600 }}>
              Approve
            </button>
            <button onClick={() => void handleDecision(item.id, 'changes_requested')} style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff' }}>
              Request Changes
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
