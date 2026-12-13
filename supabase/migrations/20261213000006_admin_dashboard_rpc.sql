-- ============================================================================
-- YojnaSetu Phase 5: Admin Dashboard RPCs & Audit Logging Foundation
-- ============================================================================

-- Allow super_admin to read all admin_users
CREATE POLICY "Super admins can read all admin_users"
  ON public.admin_users FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users au
      JOIN public.admin_roles ar ON ar.id = au.role_id
      WHERE au.id = auth.uid() AND au.is_active = true AND ar.name = 'super_admin'
    )
  );

-- Secure dashboard metrics RPC (verifies active admin on server)
CREATE OR REPLACE FUNCTION public.get_admin_dashboard_metrics()
RETURNS JSONB AS $$
DECLARE
  result JSONB;
BEGIN
  IF NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Unauthorized: active admin role required';
  END IF;

  SELECT jsonb_build_object(
    'total_users', (SELECT COUNT(*) FROM public.profiles),
    'total_family_members', (SELECT COUNT(*) FROM public.family_members),
    'total_schemes', (SELECT COUNT(*) FROM public.schemes),
    'published_schemes', (SELECT COUNT(*) FROM public.schemes WHERE status = 'published'),
    'draft_schemes', (SELECT COUNT(*) FROM public.schemes WHERE status = 'draft'),
    'under_review_schemes', (SELECT COUNT(*) FROM public.schemes WHERE status = 'under_review'),
    'open_support_requests', (SELECT COUNT(*) FROM public.support_requests WHERE status IN ('open', 'in_progress'))
  ) INTO result;

  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Secure audit logging RPC (verifies active admin on server)
CREATE OR REPLACE FUNCTION public.log_admin_event(
  p_action TEXT,
  p_target_table TEXT,
  p_target_id UUID DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS VOID AS $$
BEGIN
  IF NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Unauthorized: active admin role required';
  END IF;

  INSERT INTO public.audit_logs (actor_id, action, target_table, target_id, metadata)
  VALUES (auth.uid(), p_action, p_target_table, p_target_id, COALESCE(p_metadata, '{}'::jsonb));
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
