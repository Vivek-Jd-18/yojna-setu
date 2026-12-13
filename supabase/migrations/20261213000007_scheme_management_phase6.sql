-- ============================================================================
-- YojnaSetu Phase 6: Government Scheme Management System
-- ============================================================================

-- 1. Extend schemes table
ALTER TABLE public.schemes
  DROP CONSTRAINT IF EXISTS schemes_status_check;

ALTER TABLE public.schemes
  ADD COLUMN IF NOT EXISTS short_description TEXT,
  ADD COLUMN IF NOT EXISTS subcategory TEXT,
  ADD COLUMN IF NOT EXISTS scheme_type TEXT,
  ADD COLUMN IF NOT EXISTS benefits JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS application_method TEXT,
  ADD COLUMN IF NOT EXISTS application_steps JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS department_contact TEXT,
  ADD COLUMN IF NOT EXISTS version INTEGER NOT NULL DEFAULT 1;

ALTER TABLE public.schemes
  ADD CONSTRAINT schemes_status_check CHECK (
    status IN (
      'draft',
      'submitted_for_review',
      'under_review',
      'changes_requested',
      'approved',
      'published',
      'suspended',
      'expired',
      'archived'
    )
  );

-- 2. Multi-state applicability junction table
CREATE TABLE IF NOT EXISTS public.scheme_states (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scheme_id UUID NOT NULL REFERENCES public.schemes(id) ON DELETE CASCADE,
  state_id UUID NOT NULL REFERENCES public.states(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(scheme_id, state_id)
);

-- 3. Required documents per scheme
CREATE TABLE IF NOT EXISTS public.scheme_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scheme_id UUID NOT NULL REFERENCES public.schemes(id) ON DELETE CASCADE,
  document_name TEXT NOT NULL,
  description TEXT,
  is_mandatory BOOLEAN NOT NULL DEFAULT true,
  instructions TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Scheme version history
CREATE TABLE IF NOT EXISTS public.scheme_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scheme_id UUID NOT NULL REFERENCES public.schemes(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  snapshot JSONB NOT NULL,
  changed_by UUID REFERENCES public.admin_users(id) ON DELETE SET NULL,
  change_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(scheme_id, version_number)
);

-- 5. Scheme reviews
CREATE TABLE IF NOT EXISTS public.scheme_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scheme_id UUID NOT NULL REFERENCES public.schemes(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  reviewer_id UUID REFERENCES public.admin_users(id) ON DELETE SET NULL,
  decision TEXT NOT NULL CHECK (decision IN ('approved', 'changes_requested')),
  comments TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Extend scheme_translations
ALTER TABLE public.scheme_translations
  ADD COLUMN IF NOT EXISTS short_description TEXT,
  ADD COLUMN IF NOT EXISTS detailed_description TEXT,
  ADD COLUMN IF NOT EXISTS document_descriptions JSONB NOT NULL DEFAULT '[]'::jsonb;

-- 7. Extend scheme_sources
ALTER TABLE public.scheme_sources
  ADD COLUMN IF NOT EXISTS publishing_department TEXT,
  ADD COLUMN IF NOT EXISTS verified_by UUID REFERENCES public.admin_users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- 8. Enable RLS on new tables
ALTER TABLE public.scheme_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheme_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheme_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheme_reviews ENABLE ROW LEVEL SECURITY;

-- Public read for published schemes' states & documents
CREATE POLICY "Public can read states of published schemes"
  ON public.scheme_states FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.schemes s
      WHERE s.id = scheme_id AND (s.status = 'published' OR public.is_active_admin())
    )
  );

CREATE POLICY "Public can read documents of published schemes"
  ON public.scheme_documents FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.schemes s
      WHERE s.id = scheme_id AND (s.status = 'published' OR public.is_active_admin())
    )
  );

-- Admin-only read for versions & reviews
CREATE POLICY "Active admins can read scheme_versions"
  ON public.scheme_versions FOR SELECT USING (public.is_active_admin());

CREATE POLICY "Active admins can read scheme_reviews"
  ON public.scheme_reviews FOR SELECT USING (public.is_active_admin());

-- Tighten public scheme_translations SELECT to approved only for non-admins
DROP POLICY IF EXISTS "Public can read approved translations of published schemes" ON public.scheme_translations;
CREATE POLICY "Public can read approved translations of published schemes"
  ON public.scheme_translations FOR SELECT
  USING (
    public.is_active_admin() OR (
      review_status = 'approved' AND EXISTS (
        SELECT 1 FROM public.schemes s
        WHERE s.id = scheme_id
          AND s.status = 'published'
          AND (s.effective_until IS NULL OR s.effective_until >= CURRENT_DATE)
      )
    )
  );

-- 9. Workflow Transition RPCs (Server-Enforced RBAC + Audit + Versioning)
CREATE OR REPLACE FUNCTION public.submit_scheme_for_review(
  p_scheme_id UUID,
  p_expected_version INTEGER
)
RETURNS VOID AS $$
DECLARE
  v_scheme public.schemes%ROWTYPE;
BEGIN
  IF NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT * INTO v_scheme FROM public.schemes WHERE id = p_scheme_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Scheme not found';
  END IF;
  IF v_scheme.version <> p_expected_version THEN
    RAISE EXCEPTION 'Concurrent modification detected. Please reload the scheme.';
  END IF;
  IF v_scheme.status NOT IN ('draft', 'changes_requested') THEN
    RAISE EXCEPTION 'Only draft or changes_requested schemes can be submitted';
  END IF;

  UPDATE public.schemes
  SET status = 'submitted_for_review', version = version + 1
  WHERE id = p_scheme_id;

  INSERT INTO public.scheme_versions (scheme_id, version_number, snapshot, changed_by, change_reason)
  VALUES (p_scheme_id, v_scheme.version + 1, to_jsonb(v_scheme), auth.uid(), 'Submitted for review');

  PERFORM public.log_admin_event('scheme_submitted', 'schemes', p_scheme_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.review_scheme(
  p_scheme_id UUID,
  p_decision TEXT,
  p_comments TEXT
)
RETURNS VOID AS $$
DECLARE
  v_scheme public.schemes%ROWTYPE;
  v_role TEXT;
BEGIN
  SELECT ar.name INTO v_role
  FROM public.admin_users au
  JOIN public.admin_roles ar ON ar.id = au.role_id
  WHERE au.id = auth.uid() AND au.is_active = true;

  IF v_role NOT IN ('super_admin', 'reviewer') THEN
    RAISE EXCEPTION 'Unauthorized: reviewer or super_admin role required';
  END IF;

  IF p_decision NOT IN ('approved', 'changes_requested') THEN
    RAISE EXCEPTION 'Invalid review decision';
  END IF;

  IF LENGTH(TRIM(COALESCE(p_comments, ''))) = 0 THEN
    RAISE EXCEPTION 'Review comments are mandatory';
  END IF;

  SELECT * INTO v_scheme FROM public.schemes WHERE id = p_scheme_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Scheme not found';
  END IF;

  IF v_scheme.created_by = auth.uid() AND v_role <> 'super_admin' THEN
    RAISE EXCEPTION 'Reviewers cannot approve their own scheme';
  END IF;

  UPDATE public.schemes
  SET status = p_decision, version = version + 1
  WHERE id = p_scheme_id;

  INSERT INTO public.scheme_reviews (scheme_id, version_number, reviewer_id, decision, comments)
  VALUES (p_scheme_id, v_scheme.version + 1, auth.uid(), p_decision, p_comments);

  PERFORM public.log_admin_event('scheme_' || p_decision, 'schemes', p_scheme_id, jsonb_build_object('comments', p_comments));
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.update_scheme_lifecycle_status(
  p_scheme_id UUID,
  p_new_status TEXT
)
RETURNS VOID AS $$
DECLARE
  v_role TEXT;
BEGIN
  SELECT ar.name INTO v_role
  FROM public.admin_users au
  JOIN public.admin_roles ar ON ar.id = au.role_id
  WHERE au.id = auth.uid() AND au.is_active = true;

  IF v_role NOT IN ('super_admin', 'scheme_manager') THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF p_new_status NOT IN ('published', 'suspended', 'expired', 'archived') THEN
    RAISE EXCEPTION 'Invalid lifecycle status';
  END IF;

  UPDATE public.schemes
  SET status = p_new_status, version = version + 1
  WHERE id = p_scheme_id;

  PERFORM public.log_admin_event('scheme_status_' || p_new_status, 'schemes', p_scheme_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
