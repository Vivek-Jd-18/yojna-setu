-- ============================================================================
-- YojnaSetu Phase 9: Document Checklists & Self-Reported Application Tracking
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.user_document_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  family_member_id UUID REFERENCES public.family_members(id) ON DELETE CASCADE,
  scheme_id UUID NOT NULL REFERENCES public.schemes(id) ON DELETE CASCADE,
  document_id UUID NOT NULL REFERENCES public.scheme_documents(id) ON DELETE CASCADE,
  is_prepared BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, family_member_id, scheme_id, document_id)
);

CREATE INDEX IF NOT EXISTS idx_user_doc_progress_user_scheme
  ON public.user_document_progress(user_id, scheme_id);

ALTER TABLE public.user_document_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own document progress"
  ON public.user_document_progress FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.user_application_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  family_member_id UUID REFERENCES public.family_members(id) ON DELETE SET NULL,
  scheme_id UUID NOT NULL REFERENCES public.schemes(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'planning' CHECK (
    status IN (
      'planning',
      'preparing_documents',
      'submitted',
      'under_review',
      'info_requested',
      'approved',
      'rejected',
      'withdrawn'
    )
  ),
  reference_number TEXT,
  submitted_date DATE,
  notes TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, family_member_id, scheme_id)
);

CREATE INDEX IF NOT EXISTS idx_user_app_records_user
  ON public.user_application_records(user_id, scheme_id);

ALTER TABLE public.user_application_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own application records"
  ON public.user_application_records FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
