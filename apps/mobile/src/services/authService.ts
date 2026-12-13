import { Session, User } from '@supabase/supabase-js';
import { SupportedLanguageCode } from '../localization';
import { getSupabaseClient, isSupabaseConfigured } from './supabase';

export interface ProfileRecord {
  id: string;
  full_name: string | null;
  preferred_language: SupportedLanguageCode;
  state_id: string | null;
  district_id: string | null;
  consent_accepted_at: string | null;
  onboarding_completed: boolean;
  onboarding_completed_at: string | null;
  date_of_birth: string | null;
  gender: string | null;
  occupation: string | null;
  income_bracket: string | null;
  social_category: string | null;
}

export const authService = {
  isConfigured(): boolean {
    return isSupabaseConfigured();
  },

  async getSession(): Promise<Session | null> {
    if (!isSupabaseConfigured()) return null;
    const { data, error } = await getSupabaseClient().auth.getSession();
    if (error) throw error;
    return data.session;
  },

  async signUpWithEmail(params: {
    email: string;
    password: string;
    fullName: string;
    preferredLanguage: SupportedLanguageCode;
  }) {
    const client = getSupabaseClient();
    return client.auth.signUp({
      email: params.email.trim().toLowerCase(),
      password: params.password,
      options: {
        data: {
          full_name: params.fullName.trim(),
          preferred_language: params.preferredLanguage,
        },
      },
    });
  },

  async signInWithEmail(email: string, password: string) {
    const client = getSupabaseClient();
    return client.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
  },

  async sendPhoneOtp(e164Phone: string) {
    const client = getSupabaseClient();
    return client.auth.signInWithOtp({
      phone: e164Phone,
    });
  },

  async verifyPhoneOtp(e164Phone: string, token: string) {
    const client = getSupabaseClient();
    return client.auth.verifyOtp({
      phone: e164Phone,
      token: token.trim(),
      type: 'sms',
    });
  },

  async resendEmailVerification(email: string) {
    const client = getSupabaseClient();
    return client.auth.resend({
      type: 'signup',
      email: email.trim().toLowerCase(),
    });
  },

  async sendPasswordResetEmail(email: string) {
    const client = getSupabaseClient();
    return client.auth.resetPasswordForEmail(email.trim().toLowerCase());
  },

  async updatePassword(newPassword: string) {
    const client = getSupabaseClient();
    return client.auth.updateUser({ password: newPassword });
  },

  async signOut() {
    if (!isSupabaseConfigured()) return;
    const { error } = await getSupabaseClient().auth.signOut();
    if (error) throw error;
  },

  async ensureProfile(
    user: User,
    preferredLanguage: SupportedLanguageCode
  ): Promise<ProfileRecord | null> {
    const client = getSupabaseClient();
    const { data: existing, error: fetchError } = await client
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (fetchError) throw fetchError;
    if (existing) return existing as ProfileRecord;

    const fullName =
      typeof user.user_metadata?.full_name === 'string'
        ? user.user_metadata.full_name
        : null;

    const { data: created, error: insertError } = await client
      .from('profiles')
      .upsert(
        {
          id: user.id,
          full_name: fullName,
          preferred_language: preferredLanguage,
          consent_accepted_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      )
      .select('*')
      .single();

    if (insertError) throw insertError;
    return created as ProfileRecord;
  },

  async updateProfileOnboarding(
    userId: string,
    payload: Partial<ProfileRecord>
  ): Promise<ProfileRecord> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('profiles')
      .update(payload)
      .eq('id', userId)
      .select('*')
      .single();

    if (error) throw error;
    return data as ProfileRecord;
  },
};
