import { supabase } from '@/lib/supabase';
import type { Profile, Role } from '@/types';
import { checkError } from './_helpers';

export const employeeService = {
  async listEmployees(): Promise<Profile[]> {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, role, phone, created_at, updated_at')
      .order('role')
      .order('full_name');
    checkError(error);
    return (data ?? []) as Profile[];
  },

  async updateRole(id: string, role: Role): Promise<void> {
    const { error } = await supabase.from('profiles').update({ role }).eq('id', id);
    checkError(error);
  },

  async updateEmployee(id: string, patch: { full_name?: string; phone?: string | null }): Promise<void> {
    const { error } = await supabase.from('profiles').update(patch).eq('id', id);
    checkError(error);
  },
};
