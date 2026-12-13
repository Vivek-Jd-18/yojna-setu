export type LanguageCode = 'en' | 'hi' | 'gu' | 'mr' | 'bn' | 'ta' | 'te' | 'kn';

export type SchemeLevel = 'central' | 'state';

export type SchemeStatus =
  | 'draft'
  | 'under_review'
  | 'approved'
  | 'published'
  | 'suspended'
  | 'expired'
  | 'archived';

export type AdminRoleName =
  | 'super_admin'
  | 'scheme_manager'
  | 'reviewer'
  | 'content_manager'
  | 'support_agent'
  | 'analyst';

export interface Database {
  public: {
    Tables: {
      states: {
        Row: {
          id: string;
          name: string;
          code: string;
          is_active: boolean;
          created_at: string;
        };
      };
      districts: {
        Row: {
          id: string;
          state_id: string;
          name: string;
          code: string | null;
          is_active: boolean;
          created_at: string;
        };
      };
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          preferred_language: LanguageCode;
          state_id: string | null;
          district_id: string | null;
          consent_accepted_at: string | null;
          created_at: string;
          updated_at: string;
        };
      };
      family_members: {
        Row: {
          id: string;
          user_id: string;
          relationship: string;
          display_name: string;
          date_of_birth: string | null;
          age_years: number | null;
          gender: 'male' | 'female' | 'other' | 'prefer_not_to_say' | null;
          occupation: string | null;
          category: string | null;
          state_id: string | null;
          district_id: string | null;
          eligibility_attributes: Record<string, unknown>;
          created_at: string;
          updated_at: string;
        };
      };
      schemes: {
        Row: {
          id: string;
          scheme_code: string;
          scheme_name: string;
          slug: string;
          description: string;
          scheme_level: SchemeLevel;
          department_id: string | null;
          category_id: string | null;
          applicable_state_id: string | null;
          benefit_summary: string | null;
          eligibility_summary: string | null;
          official_application_url: string | null;
          official_information_url: string | null;
          status: SchemeStatus;
          effective_from: string | null;
          effective_until: string | null;
          last_verified_at: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
      };
      saved_schemes: {
        Row: {
          id: string;
          user_id: string;
          scheme_id: string;
          created_at: string;
        };
      };
    };
  };
}
