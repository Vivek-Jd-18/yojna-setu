-- ============================================================================
-- YojnaSetu Phase 10: Human Consultation & Support Workflow
-- ============================================================================

ALTER TABLE public.support_requests
  DROP CONSTRAINT IF EXISTS support_requests_status_check;

ALTER TABLE public.support_requests
  ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'other'
    CHECK (category IN ('eligibility_question','application_guidance','document_clarification','process_problem','scheme_correction','technical_issue','other')),
  ADD COLUMN IF NOT EXISTS scheme_id UUID REFERENCES public.schemes(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS family_member_id UUID REFERENCES public.family_members(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS assigned_to UUID REFERENCES public.admin_users(id) ON DELETE SET NULL;

ALTER TABLE public.support_requests
  ADD CONSTRAINT support_requests_status_check CHECK (
    status IN ('new','open','assigned','waiting_for_user','waiting_for_support','resolved','closed')
  );

ALTER TABLE public.support_request_messages
  ADD COLUMN IF NOT EXISTS is_internal_note BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS sender_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;

-- Ensure citizens NEVER see internal notes
DROP POLICY IF EXISTS "Users can view messages for own support requests" ON public.support_request_messages;
CREATE POLICY "Users can view public messages for own support requests"
  ON public.support_request_messages FOR SELECT
  USING (
    is_internal_note = false AND EXISTS (
      SELECT 1 FROM public.support_requests sr
      WHERE sr.id = support_request_id AND sr.user_id = auth.uid()
    )
  );

-- Support Agent & Super Admin access
CREATE POLICY "Support staff can manage support requests"
  ON public.support_requests FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users au
      JOIN public.admin_roles ar ON ar.id = au.role_id
      WHERE au.id = auth.uid() AND au.is_active = true AND ar.name IN ('super_admin', 'support_agent')
    )
  );

CREATE POLICY "Support staff can manage support messages"
  ON public.support_request_messages FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users au
      JOIN public.admin_roles ar ON ar.id = au.role_id
      WHERE au.id = auth.uid() AND au.is_active = true AND ar.name IN ('super_admin', 'support_agent')
    )
  );
