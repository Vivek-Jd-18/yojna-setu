-- ============================================================================
-- YojnaSetu Phase 7: Rule-Based Eligibility Engine & Evaluation History
-- ============================================================================

-- 1. Extend eligibility_rule_sets for rule_tree, approval & versioning
ALTER TABLE public.eligibility_rule_sets
  DROP CONSTRAINT IF EXISTS eligibility_rule_sets_status_check;

ALTER TABLE public.eligibility_rule_sets
  ADD COLUMN IF NOT EXISTS rule_tree JSONB,
  ADD COLUMN IF NOT EXISTS source_reference TEXT,
  ADD COLUMN IF NOT EXISTS last_verified_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES public.admin_users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS approved_by UUID REFERENCES public.admin_users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ;

ALTER TABLE public.eligibility_rule_sets
  ADD CONSTRAINT eligibility_rule_sets_status_check CHECK (
    status IN ('draft', 'submitted', 'approved', 'active', 'superseded', 'archived')
  );

-- 2. Evaluation History Table (Owner-Only)
CREATE TABLE IF NOT EXISTS public.eligibility_evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  family_member_id UUID REFERENCES public.family_members(id) ON DELETE SET NULL,
  scheme_id UUID NOT NULL REFERENCES public.schemes(id) ON DELETE CASCADE,
  rule_set_version INTEGER NOT NULL,
  outcome TEXT NOT NULL CHECK (
    outcome IN ('ELIGIBLE', 'POTENTIALLY_ELIGIBLE', 'NOT_ELIGIBLE', 'UNABLE_TO_DETERMINE')
  ),
  missing_fields JSONB NOT NULL DEFAULT '[]'::jsonb,
  condition_results JSONB NOT NULL DEFAULT '[]'::jsonb,
  summary TEXT NOT NULL,
  evaluated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_eligibility_eval_user_scheme
  ON public.eligibility_evaluations(user_id, scheme_id, evaluated_at DESC);

ALTER TABLE public.eligibility_evaluations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own eligibility evaluations"
  ON public.eligibility_evaluations FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 3. Secure Rule Set Approval & Activation RPC
CREATE OR REPLACE FUNCTION public.approve_and_activate_rule_set(
  p_rule_set_id UUID
)
RETURNS VOID AS $$
DECLARE
  v_role TEXT;
  v_rs public.eligibility_rule_sets%ROWTYPE;
BEGIN
  SELECT ar.name INTO v_role
  FROM public.admin_users au
  JOIN public.admin_roles ar ON ar.id = au.role_id
  WHERE au.id = auth.uid() AND au.is_active = true;

  IF v_role NOT IN ('super_admin', 'reviewer') THEN
    RAISE EXCEPTION 'Unauthorized: reviewer or super_admin role required';
  END IF;

  SELECT * INTO v_rs FROM public.eligibility_rule_sets WHERE id = p_rule_set_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Rule set not found';
  END IF;

  -- Supersede any currently active rule set for the same scheme
  UPDATE public.eligibility_rule_sets
  SET status = 'superseded'
  WHERE scheme_id = v_rs.scheme_id AND status = 'active' AND id <> p_rule_set_id;

  -- Activate this rule set
  UPDATE public.eligibility_rule_sets
  SET status = 'active', approved_by = auth.uid(), approved_at = NOW()
  WHERE id = p_rule_set_id;

  PERFORM public.log_admin_event('rule_set_activated', 'eligibility_rule_sets', p_rule_set_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
