export type AdminRoleName =
  | 'super_admin'
  | 'scheme_manager'
  | 'reviewer'
  | 'content_manager'
  | 'support_agent'
  | 'analyst';

export type AdminFeature =
  | 'dashboard'
  | 'schemes'
  | 'scheme_categories'
  | 'departments'
  | 'eligibility_rules'
  | 'translations'
  | 'users'
  | 'support_requests'
  | 'blogs_announcements'
  | 'analytics'
  | 'admin_users'
  | 'audit_logs'
  | 'settings';

export type AccessLevel = 'full' | 'limited' | 'review' | 'none';

const PERMISSION_MATRIX: Record<AdminRoleName, Record<AdminFeature, AccessLevel>> = {
  super_admin: {
    dashboard: 'full',
    schemes: 'full',
    scheme_categories: 'full',
    departments: 'full',
    eligibility_rules: 'full',
    translations: 'full',
    users: 'full',
    support_requests: 'full',
    blogs_announcements: 'full',
    analytics: 'full',
    admin_users: 'full',
    audit_logs: 'full',
    settings: 'full',
  },
  scheme_manager: {
    dashboard: 'full',
    schemes: 'full',
    scheme_categories: 'full',
    departments: 'full',
    eligibility_rules: 'full',
    translations: 'full',
    users: 'none',
    support_requests: 'limited',
    blogs_announcements: 'none',
    analytics: 'limited',
    admin_users: 'none',
    audit_logs: 'none',
    settings: 'none',
  },
  reviewer: {
    dashboard: 'full',
    schemes: 'review',
    scheme_categories: 'none',
    departments: 'none',
    eligibility_rules: 'review',
    translations: 'review',
    users: 'none',
    support_requests: 'none',
    blogs_announcements: 'none',
    analytics: 'limited',
    admin_users: 'none',
    audit_logs: 'none',
    settings: 'none',
  },
  content_manager: {
    dashboard: 'full',
    schemes: 'limited',
    scheme_categories: 'none',
    departments: 'none',
    eligibility_rules: 'none',
    translations: 'full',
    users: 'none',
    support_requests: 'none',
    blogs_announcements: 'full',
    analytics: 'limited',
    admin_users: 'none',
    audit_logs: 'none',
    settings: 'none',
  },
  support_agent: {
    dashboard: 'full',
    schemes: 'none',
    scheme_categories: 'none',
    departments: 'none',
    eligibility_rules: 'none',
    translations: 'none',
    users: 'limited',
    support_requests: 'full',
    blogs_announcements: 'none',
    analytics: 'limited',
    admin_users: 'none',
    audit_logs: 'none',
    settings: 'none',
  },
  analyst: {
    dashboard: 'full',
    schemes: 'none',
    scheme_categories: 'none',
    departments: 'none',
    eligibility_rules: 'none',
    translations: 'none',
    users: 'none',
    support_requests: 'none',
    blogs_announcements: 'none',
    analytics: 'full',
    admin_users: 'none',
    audit_logs: 'none',
    settings: 'none',
  },
};

export function hasFeatureAccess(
  role: AdminRoleName | undefined,
  feature: AdminFeature
): boolean {
  if (!role) return false;
  return PERMISSION_MATRIX[role]?.[feature] !== 'none';
}

export function getFeatureAccessLevel(
  role: AdminRoleName | undefined,
  feature: AdminFeature
): AccessLevel {
  if (!role) return 'none';
  return PERMISSION_MATRIX[role]?.[feature] ?? 'none';
}
