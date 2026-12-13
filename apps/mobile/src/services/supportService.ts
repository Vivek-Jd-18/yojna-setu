import { getSupabaseClient, isSupabaseConfigured } from './supabase';

export type SupportCategory =
  | 'eligibility_question'
  | 'application_guidance'
  | 'document_clarification'
  | 'process_problem'
  | 'scheme_correction'
  | 'technical_issue'
  | 'other';

export interface SupportRequestItem {
  id: string;
  category: SupportCategory;
  subject: string;
  description: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface SupportMessageItem {
  id: string;
  sender_type: 'citizen' | 'support_agent';
  message: string;
  created_at: string;
}

export const supportService = {
  async listMyRequests(userId: string): Promise<SupportRequestItem[]> {
    if (!isSupabaseConfigured()) return [];
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('support_requests')
      .select('id, category, subject, description, status, created_at, updated_at')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as SupportRequestItem[];
  },

  async createRequest(params: {
    userId: string;
    category: SupportCategory;
    subject: string;
    description: string;
    schemeId?: string | null;
  }): Promise<string> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('support_requests')
      .insert({
        user_id: params.userId,
        category: params.category,
        subject: params.subject.trim(),
        description: params.description.trim(),
        scheme_id: params.schemeId ?? null,
        status: 'new',
      })
      .select('id')
      .single();
    if (error) throw error;
    return data.id;
  },

  async listMessages(requestId: string): Promise<SupportMessageItem[]> {
    if (!isSupabaseConfigured()) return [];
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('support_request_messages')
      .select('id, sender_type, message, created_at')
      .eq('support_request_id', requestId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data ?? []) as SupportMessageItem[];
  },

  async sendMessage(requestId: string, userId: string, message: string): Promise<void> {
    const client = getSupabaseClient();
    const { error } = await client.from('support_request_messages').insert({
      support_request_id: requestId,
      sender_type: 'citizen',
      sender_id: userId,
      message: message.trim(),
      is_internal_note: false,
    });
    if (error) throw error;
  },
};
