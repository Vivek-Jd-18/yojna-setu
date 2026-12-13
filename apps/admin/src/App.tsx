import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminAuthProvider, useAdminAuth } from './contexts/AdminAuthContext';
import { AdminLayout } from './layouts/AdminLayout';
import { AdminUsersPage } from './pages/AdminUsersPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { BlogsAdminPage } from './pages/BlogsAdminPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { DashboardPage } from './pages/DashboardPage';
import { DepartmentsPage } from './pages/DepartmentsPage';
import { EligibilityRulesPage } from './pages/EligibilityRulesPage';
import { LoginPage } from './pages/LoginPage';
import { PlannedModulePage } from './pages/PlannedModulePage';
import { ReviewQueuePage } from './pages/ReviewQueuePage';
import { SchemeDetailPage } from './pages/SchemeDetailPage';
import { SchemeFormPage } from './pages/SchemeFormPage';
import { SchemesListPage } from './pages/SchemesListPage';
import { SupportRequestsPage } from './pages/SupportRequestsPage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';

function AdminRoutes() {
  const { status } = useAdminAuth();

  if (status === 'initializing') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p>Verifying administrator session...</p>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  if (status === 'unauthorized') {
    return (
      <Routes>
        <Route path="*" element={<UnauthorizedPage />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/schemes" element={<SchemesListPage />} />
        <Route path="/schemes/new" element={<SchemeFormPage />} />
        <Route path="/schemes/review" element={<ReviewQueuePage />} />
        <Route path="/schemes/published" element={<SchemesListPage defaultStatus="published" title="Published Schemes" />} />
        <Route path="/schemes/:id" element={<SchemeDetailPage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/departments" element={<DepartmentsPage />} />
        <Route path="/rules" element={<EligibilityRulesPage />} />
        <Route path="/translations" element={<PlannedModulePage title="Translations" phase="Phase 6/7" />} />
        <Route path="/users" element={<PlannedModulePage title="Users" phase="Phase 10" />} />
        <Route path="/support" element={<SupportRequestsPage />} />
        <Route path="/content" element={<BlogsAdminPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/admin-users" element={<AdminUsersPage />} />
        <Route path="/audit-logs" element={<AuditLogsPage />} />
        <Route path="/settings" element={<PlannedModulePage title="Settings" phase="Phase 11" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AdminAuthProvider>
        <AdminRoutes />
      </AdminAuthProvider>
    </BrowserRouter>
  );
}

export default App;
