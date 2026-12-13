-- ============================================================================
-- YojnaSetu Phase 2: Storage Bucket Foundation
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('user-documents', 'user-documents', false, 5242880, ARRAY['application/pdf', 'image/jpeg', 'image/png']),
  ('profile-images', 'profile-images', false, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('scheme-public-docs', 'scheme-public-docs', true, 10485760, ARRAY['application/pdf']),
  ('admin-assets', 'admin-assets', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'])
ON CONFLICT (id) DO NOTHING;

-- Private user-documents: users can only access their own folder (<user_id>/*)
CREATE POLICY "Users can manage own documents"
  ON storage.objects FOR ALL
  USING (bucket_id = 'user-documents' AND auth.uid()::text = (storage.foldername(name))[1])
  WITH CHECK (bucket_id = 'user-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Private profile-images: users can only access their own folder (<user_id>/*)
CREATE POLICY "Users can manage own profile images"
  ON storage.objects FOR ALL
  USING (bucket_id = 'profile-images' AND auth.uid()::text = (storage.foldername(name))[1])
  WITH CHECK (bucket_id = 'profile-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Public scheme-public-docs: anyone can read; only active admins can write
CREATE POLICY "Public can read scheme public docs"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'scheme-public-docs');
