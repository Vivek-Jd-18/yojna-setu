-- ============================================================================
-- YojnaSetu Phase 2: Verified Reference Seed Data
-- Source: ISO 3166-2:IN (28 States + 8 Union Territories of India)
-- ============================================================================

INSERT INTO public.states (name, code) VALUES
  ('Andhra Pradesh', 'IN-AP'),
  ('Arunachal Pradesh', 'IN-AR'),
  ('Assam', 'IN-AS'),
  ('Bihar', 'IN-BR'),
  ('Chhattisgarh', 'IN-CG'),
  ('Goa', 'IN-GA'),
  ('Gujarat', 'IN-GJ'),
  ('Haryana', 'IN-HR'),
  ('Himachal Pradesh', 'IN-HP'),
  ('Jharkhand', 'IN-JH'),
  ('Karnataka', 'IN-KA'),
  ('Kerala', 'IN-KL'),
  ('Madhya Pradesh', 'IN-MP'),
  ('Maharashtra', 'IN-MH'),
  ('Manipur', 'IN-MN'),
  ('Meghalaya', 'IN-ML'),
  ('Mizoram', 'IN-MZ'),
  ('Nagaland', 'IN-NL'),
  ('Odisha', 'IN-OD'),
  ('Punjab', 'IN-PB'),
  ('Rajasthan', 'IN-RJ'),
  ('Sikkim', 'IN-SK'),
  ('Tamil Nadu', 'IN-TN'),
  ('Telangana', 'IN-TS'),
  ('Tripura', 'IN-TR'),
  ('Uttar Pradesh', 'IN-UP'),
  ('Uttarakhand', 'IN-UK'),
  ('West Bengal', 'IN-WB'),
  ('Andaman and Nicobar Islands', 'IN-AN'),
  ('Chandigarh', 'IN-CH'),
  ('Dadra and Nagar Haveli and Daman and Diu', 'IN-DH'),
  ('Delhi', 'IN-DL'),
  ('Jammu and Kashmir', 'IN-JK'),
  ('Ladakh', 'IN-LA'),
  ('Lakshadweep', 'IN-LD'),
  ('Puducherry', 'IN-PY')
ON CONFLICT (code) DO NOTHING;

-- Initial Scheme Categories
INSERT INTO public.scheme_categories (slug, name, icon_name, sort_order) VALUES
  ('education', 'Education', 'school-outline', 1),
  ('healthcare', 'Healthcare', 'medkit-outline', 2),
  ('agriculture', 'Agriculture', 'leaf-outline', 3),
  ('women-child-welfare', 'Women and Child Welfare', 'heart-outline', 4),
  ('employment', 'Employment', 'briefcase-outline', 5),
  ('business-entrepreneurship', 'Business and Entrepreneurship', 'storefront-outline', 6),
  ('housing', 'Housing', 'home-outline', 7),
  ('loans-financial-assistance', 'Loans and Financial Assistance', 'cash-outline', 8),
  ('insurance', 'Insurance', 'shield-checkmark-outline', 9),
  ('pension', 'Pension', 'people-outline', 10),
  ('social-welfare', 'Social Welfare', 'hand-left-outline', 11),
  ('disability-benefits', 'Disability Benefits', 'accessibility-outline', 12)
ON CONFLICT (slug) DO NOTHING;

-- Initial Admin Roles
INSERT INTO public.admin_roles (name, description, permissions) VALUES
  ('super_admin', 'Full platform administration and role management', '{"all": true}'::jsonb),
  ('scheme_manager', 'Create and edit schemes, rules, and sources', '{"schemes": ["read","write"]}'::jsonb),
  ('reviewer', 'Verify official sources and approve schemes for publication', '{"schemes": ["read","approve"]}'::jsonb),
  ('content_manager', 'Manage scheme translations, blogs, and announcements', '{"translations": ["read","write"]}'::jsonb),
  ('support_agent', 'Handle citizen support and consultation requests', '{"support": ["read","reply"]}'::jsonb),
  ('analyst', 'View anonymized platform analytics', '{"analytics": ["read"]}'::jsonb)
ON CONFLICT (name) DO NOTHING;
