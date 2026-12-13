import { AdminRoleName } from '../utils/permissions';
import { getSupabaseClient, isSupabaseConfigured } from './supabase';

export interface AdminUserRecord {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  created_at: string;
  admin_roles: {
    name: AdminRoleName;
    description: string | null;
  };
}

export interface DashboardMetrics {
  total_users: number;
  total_family_members: number;
  total_schemes: number;
  published_schemes: number;
  draft_schemes: number;
  under_review_schemes: number;
  open_support_requests: number;
}

export interface AuditLogRecord {
  id: string;
  actor_id: string | null;
  action: string;
  target_table: string;
  target_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export const adminService = {
  isConfigured(): boolean {
    return isSupabaseConfigured();
  },

  async fetchCurrentAdmin(userId: string): Promise<AdminUserRecord | null> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('admin_users')
      .select('id, email, full_name, is_active, created_at, admin_roles(name, description)')
      .eq('id', userId)
      .eq('is_active', true)
      .maybeSingle();

    if (error) throw error;
    return data as unknown as AdminUserRecord | null;
  },

  async fetchDashboardMetrics(): Promise<DashboardMetrics> {
    const client = getSupabaseClient();
    const { data, error } = await client.rpc('get_admin_dashboard_metrics');
    if (error) throw error;
    return data as DashboardMetrics;
  },

  async logEvent(
    action: string,
    targetTable: string,
    targetId?: string,
    metadata?: Record<string, unknown>
  ): Promise<void> {
    const client = getSupabaseClient();
    await client.rpc('log_admin_event', {
      p_action: action,
      p_target_table: targetTable,
      p_target_id: targetId ?? null,
      p_metadata: metadata ?? {},
    });
  },

  async fetchAuditLogs(limit = 20): Promise<AuditLogRecord[]> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return (data ?? []) as AuditLogRecord[];
  },

  async fetchAdminUsers(): Promise<AdminUserRecord[]> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('admin_users')
      .select('id, email, full_name, is_active, created_at, admin_roles(name, description)')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data ?? []) as unknown as AdminUserRecord[];
  },
};
