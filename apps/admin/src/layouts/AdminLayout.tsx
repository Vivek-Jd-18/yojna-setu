import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { LogOut, Menu, Shield, X } from 'lucide-react';
import { useAdminAuth } from '../contexts/AdminAuthContext';
import { AdminFeature, hasFeatureAccess } from '../utils/permissions';

interface NavItem {
  to: string;
  label: string;
  feature: AdminFeature;
  planned?: boolean;
}

const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', label: 'Dashboard', feature: 'dashboard' },
  { to: '/schemes', label: 'Schemes', feature: 'schemes', planned: true },
  { to: '/categories', label: 'Scheme Categories', feature: 'scheme_categories', planned: true },
  { to: '/departments', label: 'Departments', feature: 'departments', planned: true },
  { to: '/rules', label: 'Eligibility Rules', feature: 'eligibility_rules', planned: true },
  { to: '/translations', label: 'Translations', feature: 'translations', planned: true },
  { to: '/users', label: 'Users', feature: 'users', planned: true },
  { to: '/support', label: 'Support Requests', feature: 'support_requests', planned: true },
  { to: '/content', label: 'Blogs & Announcements', feature: 'blogs_announcements', planned: true },
  { to: '/analytics', label: 'Analytics', feature: 'analytics', planned: true },
  { to: '/admin-users', label: 'Admin Users', feature: 'admin_users' },
  { to: '/audit-logs', label: 'Audit Logs', feature: 'audit_logs' },
  { to: '/settings', label: 'Settings', feature: 'settings', planned: true },
];

export function AdminLayout() {
  const { admin, signOut } = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const role = admin?.admin_roles?.name;

  const visibleItems = NAV_ITEMS.filter((item) => hasFeatureAccess(role, item.feature));

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside
        style={{
          width: 260,
          background: '#ffffff',
          borderRight: '1px solid #e2e8f0',
          padding: '20px 12px',
          display: sidebarOpen ? 'flex' : undefined,
          flexDirection: 'column',
          gap: 4,
        }}
        className="admin-sidebar"
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 8px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Shield size={22} color="#15803d" />
            <strong style={{ fontSize: 18, color: '#0f172a' }}>YojnaSetu Admin</strong>
          </div>
          {sidebarOpen && (
            <button
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation"
              style={{ background: 'none', border: 'none' }}
            >
              <X size={20} />
            </button>
          )}
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {visibleItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setSidebarOpen(false)}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 12px',
                borderRadius: 8,
                textDecoration: 'none',
                fontSize: 14,
                fontWeight: isActive ? 600 : 500,
                background: isActive ? '#dcfce7' : 'transparent',
                color: isActive ? '#166534' : '#334155',
              })}
            >
              <span>{item.label}</span>
              {item.planned ? (
                <span style={{ fontSize: 11, color: '#64748b', background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>
                  Planned
                </span>
              ) : null}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <header
          style={{
            height: 64,
            background: '#ffffff',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 24px',
          }}
        >
          <button
            onClick={() => setSidebarOpen((prev) => !prev)}
            aria-label="Toggle navigation"
            style={{ background: 'none', border: 'none', display: 'inline-flex', alignItems: 'center' }}
          >
            <Menu size={20} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{admin?.full_name ?? admin?.email}</div>
              <div style={{ fontSize: 12, color: '#1d4ed8', fontWeight: 600 }}>{role ?? 'unknown'}</div>
            </div>
            <button
              onClick={() => void signOut()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 12px',
                borderRadius: 8,
                border: '1px solid #cbd5e1',
                background: '#ffffff',
                fontSize: 13,
              }}
            >
              <LogOut size={16} />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <main style={{ flex: 1, padding: 24, overflowX: 'auto' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
