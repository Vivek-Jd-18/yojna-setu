import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { useAdminAuth } from '../contexts/AdminAuthContext';

export function UnauthorizedPage() {
  const { signOut } = useAdminAuth();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ maxWidth: 440, background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 32, textAlign: 'center' }}>
        <ShieldAlert size={40} color="#b91c1c" style={{ marginBottom: 12 }} />
        <h1 style={{ fontSize: 20, marginBottom: 8 }}>Unauthorized Access</h1>
        <p style={{ fontSize: 14, color: '#475569', marginBottom: 20 }}>
          Your account does not have an active administrator role in YojnaSetu.
        </p>
        <button
          onClick={() => void signOut()}
          style={{ padding: '10px 18px', borderRadius: 8, border: 'none', background: '#0f172a', color: '#ffffff', fontWeight: 600 }}
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}
