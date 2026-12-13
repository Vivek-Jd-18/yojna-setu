import React, { useEffect, useState } from 'react';
import { schemeService } from '../services/schemeService';

export function CategoriesPage() {
  const [categories, setCategories] = useState<Array<{ id: string; name: string; slug: string; is_active: boolean }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    schemeService
      .listCategories()
      .then((data) => setCategories(data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h1 style={{ fontSize: 24 }}>Scheme Categories</h1>
      {loading ? <p>Loading categories...</p> : (
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
                <th style={{ padding: 12 }}>Name</th>
                <th style={{ padding: 12 }}>Slug</th>
                <th style={{ padding: 12 }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: 12, fontWeight: 500 }}>{c.name}</td>
                  <td style={{ padding: 12, color: '#64748b' }}>{c.slug}</td>
                  <td style={{ padding: 12 }}>{c.is_active ? 'Active' : 'Inactive'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
