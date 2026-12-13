import React, { useEffect, useState } from 'react';
import { schemeService } from '../services/schemeService';

export function DepartmentsPage() {
  const [departments, setDepartments] = useState<Array<{ id: string; name: string; level: string; states: { name: string } | null }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    schemeService
      .listDepartments()
      .then((data) => setDepartments(data as unknown as typeof departments))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h1 style={{ fontSize: 24 }}>Government Departments</h1>
      {loading ? <p>Loading departments...</p> : (
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
                <th style={{ padding: 12 }}>Department Name</th>
                <th style={{ padding: 12 }}>Level</th>
                <th style={{ padding: 12 }}>State</th>
              </tr>
            </thead>
            <tbody>
              {departments.length === 0 ? (
                <tr><td colSpan={3} style={{ padding: 20, color: '#64748b' }}>No departments added yet.</td></tr>
              ) : (
                departments.map((d) => (
                  <tr key={d.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: 12, fontWeight: 500 }}>{d.name}</td>
                    <td style={{ padding: 12, textTransform: 'capitalize' }}>{d.level}</td>
                    <td style={{ padding: 12 }}>{d.states?.name ?? 'All India'}</td>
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
