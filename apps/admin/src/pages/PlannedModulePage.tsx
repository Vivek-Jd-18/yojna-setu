import React from 'react';

export function PlannedModulePage({
  title,
  phase,
}: {
  title: string;
  phase: string;
}) {
  return (
    <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 24 }}>
      <h1 style={{ fontSize: 22, marginBottom: 8 }}>{title}</h1>
      <p style={{ fontSize: 14, color: '#475569' }}>
        This module is planned for <strong>{phase}</strong> and is not yet implemented in Phase 5.
      </p>
    </div>
  );
}
