import { getSupabaseClient, isSupabaseConfigured } from './supabase';

export interface InAppNotification {
  id: string;
  category: string;
  title: string;
  message: string;
  is_read: boolean;
  deep_link: string | null;
  created_at: string;
}

export const notificationService = {
  async listNotifications(userId: string): Promise<InAppNotification[]> {
    if (!isSupabaseConfigured()) return [];
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('notifications')
      .select('id, category, title, message, is_read, deep_link, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;
    return (data ?? []) as InAppNotification[];
  },

  async markAsRead(notificationId: string): Promise<void> {
    if (!isSupabaseConfigured()) return;
    const client = getSupabaseClient();
    const { error } = await client
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notificationId);
    if (error) throw error;
  },

  async markAllAsRead(userId: string): Promise<void> {
    if (!isSupabaseConfigured()) return;
    const client = getSupabaseClient();
    const { error } = await client
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('is_read', false);
    if (error) throw error;
  },

  async registerPushToken(
    userId: string,
    token: string,
    platform: 'ios' | 'android'
  ): Promise<void> {
    if (!isSupabaseConfigured()) return;
    const client = getSupabaseClient();
    const { error } = await client.from('device_push_tokens').upsert(
      {
        user_id: userId,
        token,
        platform,
        is_active: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,token' }
    );
    if (error) throw error;
  },
};
