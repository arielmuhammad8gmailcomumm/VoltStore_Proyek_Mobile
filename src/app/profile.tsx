import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Avatar, Button, Card, Header, Input, Screen, Text } from '@/components/ui';
import { spacing } from '@/constants/theme';
import { ROLE_LABELS } from '@/constants/roles';
import { useAuth } from '@/features/auth/AuthContext';
import { authService } from '@/services/authService';
import { mapError } from '@/services/_helpers';
import { toast } from '@/stores/toast';

const schema = z.object({
  full_name: z.string().min(3, 'Nama minimal 3 karakter'),
  phone: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export default function ProfileScreen() {
  const { profile, role, userId, refreshProfile } = useAuth();

  const { control, handleSubmit, reset, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { full_name: profile?.full_name ?? '', phone: profile?.phone ?? '' },
  });

  useEffect(() => {
    reset({ full_name: profile?.full_name ?? '', phone: profile?.phone ?? '' });
  }, [profile, reset]);

  const onSubmit = async (values: FormValues) => {
    if (!userId) return;
    try {
      await authService.updateProfile(userId, { full_name: values.full_name.trim(), phone: values.phone?.trim() || null });
      await refreshProfile();
      toast('Profil diperbarui.', 'success');
    } catch (err) {
      toast(mapError(err).message, 'error');
    }
  };

  return (
    <Screen scroll>
      <Header title="Profil Saya" showBack />

      <Card style={styles.card}>
        <View style={styles.row}>
          <Avatar name={profile?.full_name} size={60} />
          <View style={styles.info}>
            <Text variant="title">{profile?.full_name || 'Pengguna'}</Text>
            <Text variant="bodySm">{role ? ROLE_LABELS[role] : '—'}</Text>
          </View>
        </View>
      </Card>

      <Controller control={control} name="full_name" render={({ field, fieldState }) => (
        <Input label="Nama Lengkap" value={field.value} onChangeText={field.onChange} error={fieldState.error?.message} leftIcon="person-outline" />
      )} />
      <Controller control={control} name="phone" render={({ field }) => (
        <Input label="Nomor Telepon" value={field.value} onChangeText={field.onChange} keyboardType="phone-pad" leftIcon="call-outline" placeholder="0812…" />
      )} />

      <Button title="Simpan Profil" icon="checkmark-circle-outline" onPress={handleSubmit(onSubmit)} loading={formState.isSubmitting} fullWidth />

      <Card style={styles.note} elevationLevel="none">
        <Text variant="caption">Role akun tidak dapat diubah sendiri dan hanya dapat diatur oleh Owner.</Text>
      </Card>
      <View style={styles.bottomSpace} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  info: { flex: 1 },
  note: { marginTop: spacing.lg, borderStyle: 'dashed' },
  bottomSpace: { height: spacing['3xl'] },
});
