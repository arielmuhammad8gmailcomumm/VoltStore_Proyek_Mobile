import { supabase } from '@/lib/supabase';
import type { AppNotification } from '@/types';
import { checkError } from './_helpers';

export const notificationService = {
  async listNotifications(): Promise<AppNotification[]> {
    const { data, error } = await supabase
      .from('notifications')
      .select('id, user_id, type, title, body, data, is_read, created_at')
      .order('created_at', { ascending: false })
      .limit(100);
    checkError(error);
    return (data ?? []) as AppNotification[];
  },

  async unreadCount(): Promise<number> {
    const { count, error } = await supabase
      .from('notifications')
      .select('id', { count: 'exact', head: true })
      .eq('is_read', false);
    checkError(error);
    return count ?? 0;
  },

  async markRead(id: string): Promise<void> {
    const { error } = await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    checkError(error);
  },

  async markAllRead(): Promise<void> {
    const { error } = await supabase.from('notifications').update({ is_read: true }).eq('is_read', false);
    checkError(error);
  },
};
