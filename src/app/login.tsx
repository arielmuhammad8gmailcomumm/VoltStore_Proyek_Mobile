import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { Link } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Button, Card, Input, Screen, Text } from '@/components/ui';
import { colors, radius, spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/AuthContext';
import { mapError } from '@/services/_helpers';
import { toast } from '@/stores/toast';

const schema = z.object({
  email: z.string().email('Format email tidak valid'),
  password: z.string().min(6, 'Kata sandi minimal 6 karakter'),
});
type FormValues = z.infer<typeof schema>;

const DEMO = [
  { role: 'Owner', email: 'owner@voltstore.id', password: 'Owner1234' },
  { role: 'Kasir', email: 'kasir@voltstore.id', password: 'Kasir1234' },
  { role: 'Gudang', email: 'gudang@voltstore.id', password: 'Gudang1234' },
];

export default function LoginScreen() {
  const { signIn } = useAuth();
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: FormValues) => {
    try {
      await signIn(values.email.trim(), values.password);
      toast('Login berhasil. Selamat datang!', 'success');
    } catch (err) {
      toast(mapError(err).message, 'error');
    }
  };

  return (
    <Screen scroll>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.brand}>
          <View style={styles.logo}>
            <Ionicons name="flash" size={30} color={colors.white} />
          </View>
          <Text variant="h1" style={styles.title}>
            VoltStore
          </Text>
          <Text variant="bodySm" align="center">
            Manajemen toko elektrik: inventaris, penjualan, dan laporan.
          </Text>
        </View>

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Email"
              leftIcon="mail-outline"
              placeholder="nama@toko.id"
              autoCapitalize="none"
              keyboardType="email-address"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.email?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Kata Sandi"
              leftIcon="lock-closed-outline"
              placeholder="••••••••"
              isPassword
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.password?.message}
              onSubmitEditing={() => {
                void handleSubmit(onSubmit)();
              }}
            />
          )}
        />

        <Button title="Masuk" onPress={handleSubmit(onSubmit)} loading={isSubmitting} fullWidth icon="log-in-outline" />

        <View style={styles.registerRow}>
          <Text variant="bodySm">Belum punya akun? </Text>
          <Link href="/register">
            <Text variant="bodySm" color={colors.primary} weight="600">
              Daftar
            </Text>
          </Link>
        </View>

        <Card style={styles.demoCard} elevationLevel="none">
          <Text variant="label" style={styles.demoTitle}>
            Akun demo (ketuk untuk mengisi)
          </Text>
          {DEMO.map((d) => (
            <Text
              key={d.email}
              variant="caption"
              style={styles.demoRow}
              onPress={() => {
                setValue('email', d.email);
                setValue('password', d.password);
              }}
            >
              {d.role}: {d.email} / {d.password}
            </Text>
          ))}
        </Card>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { alignItems: 'center', marginTop: spacing['3xl'], marginBottom: spacing['2xl'] },
  logo: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: { marginBottom: spacing.xs },
  registerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.lg, alignItems: 'center' },
  demoCard: { marginTop: spacing['2xl'], backgroundColor: colors.surfaceAlt, borderStyle: 'dashed' },
  demoTitle: { marginBottom: spacing.sm, color: colors.text },
  demoRow: { paddingVertical: 3 },
});
