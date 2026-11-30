import { supabase } from '@/lib/supabase';
import type { AuditLog, Profile } from '@/types';
import { checkError } from './_helpers';

export interface AuditLogView extends AuditLog {
  user: Pick<Profile, 'id' | 'full_name'> | null;
}

export const auditService = {
  async listAuditLogs(limit = 100): Promise<AuditLogView[]> {
    const { data, error } = await supabase
      .from('audit_logs')
      .select('*, user:profiles(id, full_name)')
      .order('created_at', { ascending: false })
      .limit(limit);
    checkError(error);
    return (data ?? []) as unknown as AuditLogView[];
  },
};
