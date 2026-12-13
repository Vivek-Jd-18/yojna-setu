-- ============================================================================
-- YojnaSetu Phase 2: Row Level Security (RLS) Policies
-- ============================================================================

-- Helper: Check if current authenticated user is an active admin
CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE id = auth.uid() AND is_active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Enable RLS on all tables
ALTER TABLE public.states ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheme_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schemes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheme_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheme_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eligibility_rule_sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eligibility_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_schemes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_request_messages ENABLE ROW LEVEL SECURITY;

-- 1. Geographic & Category Reference Data (Public Read-Only)
CREATE POLICY "Public can read active states"
  ON public.states FOR SELECT USING (is_active = true);

CREATE POLICY "Public can read active districts"
  ON public.districts FOR SELECT USING (is_active = true);

CREATE POLICY "Public can read active scheme categories"
  ON public.scheme_categories FOR SELECT USING (is_active = true);

CREATE POLICY "Public can read departments"
  ON public.departments FOR SELECT USING (true);

-- 2. User Profiles & Preferences (Owner-Only)
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can view own preferences"
  ON public.user_preferences FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own preferences"
  ON public.user_preferences FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own preferences"
  ON public.user_preferences FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 3. Family Members (Owner-Only)
CREATE POLICY "Users can manage own family members"
  ON public.family_members FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 4. Schemes & Translations (Public Read for Published Only; Admin Write)
CREATE POLICY "Public can read published schemes"
  ON public.schemes FOR SELECT
  USING (status = 'published' OR public.is_active_admin());

CREATE POLICY "Public can read approved translations of published schemes"
  ON public.scheme_translations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.schemes s
      WHERE s.id = scheme_id AND (s.status = 'published' OR public.is_active_admin())
    )
  );

CREATE POLICY "Public can read sources of published schemes"
  ON public.scheme_sources FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.schemes s
      WHERE s.id = scheme_id AND (s.status = 'published' OR public.is_active_admin())
    )
  );

-- 5. Eligibility Rule Sets & Rules (Read for Published Schemes; Admin Write)
CREATE POLICY "Public can read active rule sets of published schemes"
  ON public.eligibility_rule_sets FOR SELECT
  USING (
    (status = 'active' AND EXISTS (
      SELECT 1 FROM public.schemes s WHERE s.id = scheme_id AND s.status = 'published'
    )) OR public.is_active_admin()
  );

CREATE POLICY "Public can read rules of active rule sets"
  ON public.eligibility_rules FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.eligibility_rule_sets rs
      JOIN public.schemes s ON s.id = rs.scheme_id
      WHERE rs.id = rule_set_id AND rs.status = 'active' AND s.status = 'published'
    ) OR public.is_active_admin()
  );

-- 6. Saved Schemes (Owner-Only)
CREATE POLICY "Users can manage own saved schemes"
  ON public.saved_schemes FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 7. Support Requests & Messages (Owner-Only)
CREATE POLICY "Users can view own support requests"
  ON public.support_requests FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own support requests"
  ON public.support_requests FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view messages for own support requests"
  ON public.support_request_messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.support_requests sr
      WHERE sr.id = support_request_id AND sr.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can send citizen messages to own support requests"
  ON public.support_request_messages FOR INSERT
  WITH CHECK (
    sender_type = 'citizen' AND EXISTS (
      SELECT 1 FROM public.support_requests sr
      WHERE sr.id = support_request_id AND sr.user_id = auth.uid()
    )
  );

-- 8. Admin Tables (Deny by default to ordinary users; self-read for active admins)
CREATE POLICY "Active admins can read admin_roles"
  ON public.admin_roles FOR SELECT USING (public.is_active_admin());

CREATE POLICY "Active admins can read own admin_users record"
  ON public.admin_users FOR SELECT USING (auth.uid() = id AND is_active = true);

CREATE POLICY "Active admins can read audit_logs"
  ON public.audit_logs FOR SELECT USING (public.is_active_admin());
