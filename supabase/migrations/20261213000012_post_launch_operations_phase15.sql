-- ============================================================================
-- YojnaSetu Phase 15: User Feedback & Scheme Coverage Analytics
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.user_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (
    category IN (
      'incorrect_scheme_info',
      'broken_link',
      'incorrect_translation',
      'missing_scheme',
      'eligibility_explanation',
      'application_guidance',
      'technical_issue'
    )
  ),
  scheme_id UUID REFERENCES public.schemes(id) ON DELETE SET NULL,
  article_id UUID REFERENCES public.blog_articles(id) ON DELETE SET NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'under_review', 'resolved', 'dismissed')),
  resolution_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_feedback_status ON public.user_feedback(status, created_at DESC);

ALTER TABLE public.user_feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own feedback"
  ON public.user_feedback FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Active admins can manage all feedback"
  ON public.user_feedback FOR ALL
  USING (public.is_active_admin());

-- Scheme Coverage Analytics RPC
CREATE OR REPLACE FUNCTION public.get_scheme_coverage_analytics()
RETURNS JSONB AS $$
DECLARE
  result JSONB;
BEGIN
  IF NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Unauthorized: active admin role required';
  END IF;

  SELECT jsonb_build_object(
    'total_schemes', (SELECT COUNT(*) FROM public.schemes),
    'central_schemes', (SELECT COUNT(*) FROM public.schemes WHERE scheme_level = 'central'),
    'state_schemes', (SELECT COUNT(*) FROM public.schemes WHERE scheme_level = 'state'),
    'published_schemes', (SELECT COUNT(*) FROM public.schemes WHERE status = 'published'),
    'needs_reverification', (
      SELECT COUNT(*) FROM public.schemes
      WHERE status = 'published'
        AND (last_verified_at IS NULL OR last_verified_at < NOW() - INTERVAL '90 days')
    ),
    'open_feedback', (SELECT COUNT(*) FROM public.user_feedback WHERE status IN ('new', 'under_review'))
  ) INTO result;

  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;
