import { RefreshControl, StyleSheet, View } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Avatar, Badge, Card, EmptyState, ErrorState, Header, LoadingState, Screen, Select, Text } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { ROLE_LABELS, ROLES, type Role } from '@/constants/roles';
import { useAuth } from '@/features/auth/AuthContext';
import { employeeService } from '@/services/employeeService';
import { mapError } from '@/services/_helpers';
import { toast } from '@/stores/toast';

const roleTone: Record<Role, 'primary' | 'info' | 'warning'> = {
  owner: 'primary',
  cashier: 'info',
  warehouse: 'warning',
};

export default function OwnerEmployees() {
  const qc = useQueryClient();
  const { userId } = useAuth();

  const employees = useQuery({ queryKey: ['employees'], queryFn: () => employeeService.listEmployees() });

  const changeRole = async (id: string, role: Role) => {
    try {
      await employeeService.updateRole(id, role);
      toast('Role karyawan diperbarui.', 'success');
      qc.invalidateQueries({ queryKey: ['employees'] });
    } catch (err) {
      toast(mapError(err).message, 'error');
    }
  };

  return (
    <Screen
      scroll
      refreshControl={<RefreshControl refreshing={employees.isRefetching} onRefresh={() => { void employees.refetch(); }} tintColor={colors.primary} />}
    >
      <Header title="Karyawan" subtitle="Kelola akun & hak akses" showBack />

      <Card style={styles.info} elevationLevel="none">
        <Text variant="caption">
          Perubahan role langsung berlaku di seluruh pemeriksaan izin (database). Role hanya dapat diubah oleh Owner.
        </Text>
      </Card>

      {employees.isLoading ? (
        <LoadingState />
      ) : employees.error ? (
        <ErrorState message={(employees.error as Error).message} onRetry={() => employees.refetch()} />
      ) : employees.data && employees.data.length > 0 ? (
        employees.data.map((emp) => {
          const isSelf = emp.id === userId;
          return (
            <Card key={emp.id} style={styles.card}>
              <View style={styles.row}>
                <Avatar name={emp.full_name} />
                <View style={styles.infoCol}>
                  <Text variant="title">{emp.full_name || 'Tanpa nama'}</Text>
                  <Text variant="bodySm">{emp.phone || 'Tanpa nomor telepon'}</Text>
                  {isSelf ? (
                    <Badge label="Anda" tone="neutral" style={styles.selfBadge} />
                  ) : (
                    <Badge label={ROLE_LABELS[emp.role]} tone={roleTone[emp.role]} style={styles.selfBadge} />
                  )}
                </View>
              </View>
              <Select
                label="Role"
                value={emp.role}
                disabled={isSelf}
                options={ROLES.map((r) => ({ label: ROLE_LABELS[r], value: r }))}
                onChange={(v) => changeRole(emp.id, v)}
                containerStyle={styles.roleSelect}
              />
            </Card>
          );
        })
      ) : (
        <EmptyState icon="people-outline" title="Belum ada karyawan" />
      )}
      <View style={styles.bottomSpace} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  info: { backgroundColor: colors.surfaceAlt, borderStyle: 'dashed', marginBottom: spacing.lg },
  card: { marginBottom: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  infoCol: { flex: 1 },
  selfBadge: { marginTop: spacing.xs },
  roleSelect: { marginTop: spacing.md, marginBottom: 0 },
  bottomSpace: { height: spacing['3xl'] },
});
