-- ============================================================================
-- YojnaSetu Phase 11: Notifications, Blogs & Privacy-Preserving Analytics
-- ============================================================================

-- 1. In-App Notifications (Owner-Only + Idempotent event_key)
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (
    category IN (
      'new_scheme',
      'scheme_update',
      'saved_scheme_update',
      'deadline_reminder',
      'support_reply',
      'support_status',
      'profile_reminder',
      'announcement'
    )
  ),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  language_code TEXT NOT NULL DEFAULT 'en',
  is_read BOOLEAN NOT NULL DEFAULT false,
  deep_link TEXT,
  reference_id UUID,
  event_key TEXT UNIQUE, -- Prevents duplicate notifications for the same event
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_read
  ON public.notifications(user_id, is_read, created_at DESC);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own notifications"
  ON public.notifications FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 2. Device Push Tokens
CREATE TABLE IF NOT EXISTS public.device_push_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  token TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('ios', 'android', 'web')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, token)
);

ALTER TABLE public.device_push_tokens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own push tokens"
  ON public.device_push_tokens FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 3. Blogs & Awareness Articles
CREATE TABLE IF NOT EXISTS public.blog_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  short_description TEXT,
  body TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'general',
  tags TEXT[] NOT NULL DEFAULT '{}',
  author_id UUID REFERENCES public.admin_users(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (
    status IN ('draft','submitted_for_review','under_review','changes_requested','approved','published','archived')
  ),
  source_reference TEXT,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.blog_article_translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES public.blog_articles(id) ON DELETE CASCADE,
  language_code TEXT NOT NULL CHECK (language_code IN ('en','hi','gu','mr','bn','ta','te','kn')),
  title TEXT NOT NULL,
  short_description TEXT,
  body TEXT NOT NULL,
  review_status TEXT NOT NULL DEFAULT 'pending' CHECK (review_status IN ('pending','reviewed','approved','needs_revision')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(article_id, language_code)
);

ALTER TABLE public.blog_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_article_translations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read published blog articles"
  ON public.blog_articles FOR SELECT
  USING (status = 'published' OR public.is_active_admin());

CREATE POLICY "Public can read approved blog translations"
  ON public.blog_article_translations FOR SELECT
  USING (
    public.is_active_admin() OR (
      review_status = 'approved' AND EXISTS (
        SELECT 1 FROM public.blog_articles b WHERE b.id = article_id AND b.status = 'published'
      )
    )
  );

-- 4. Privacy-Preserving Aggregate Analytics RPC
CREATE OR REPLACE FUNCTION public.get_phase11_analytics()
RETURNS JSONB AS $$
DECLARE
  result JSONB;
BEGIN
  IF NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Unauthorized: active admin role required';
  END IF;

  SELECT jsonb_build_object(
    'schemes_published', (SELECT COUNT(*) FROM public.schemes WHERE status = 'published'),
    'schemes_draft', (SELECT COUNT(*) FROM public.schemes WHERE status = 'draft'),
    'evaluations_eligible', (SELECT COUNT(*) FROM public.eligibility_evaluations WHERE outcome = 'ELIGIBLE'),
    'evaluations_potentially_eligible', (SELECT COUNT(*) FROM public.eligibility_evaluations WHERE outcome = 'POTENTIALLY_ELIGIBLE'),
    'support_open', (SELECT COUNT(*) FROM public.support_requests WHERE status IN ('new','open','assigned','waiting_for_user','waiting_for_support')),
    'support_resolved', (SELECT COUNT(*) FROM public.support_requests WHERE status IN ('resolved','closed')),
    'notifications_total', (SELECT COUNT(*) FROM public.notifications),
    'notifications_read', (SELECT COUNT(*) FROM public.notifications WHERE is_read = true),
    'blogs_published', (SELECT COUNT(*) FROM public.blog_articles WHERE status = 'published')
  ) INTO result;

  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;
