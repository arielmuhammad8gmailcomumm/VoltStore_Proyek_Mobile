import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Header, Input, LoadingState, Screen } from '@/components/ui';
import { spacing } from '@/constants/theme';
import { supplierService } from '@/services/supplierService';
import { mapError } from '@/services/_helpers';
import { toast } from '@/stores/toast';

const schema = z.object({
  name: z.string().min(2, 'Nama supplier minimal 2 karakter'),
  contact_name: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().optional(),
  address: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export default function SupplierForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEdit = Boolean(id);
  const router = useRouter();
  const qc = useQueryClient();

  const existing = useQuery({
    queryKey: ['supplier', id],
    queryFn: () => supplierService.getSupplier(String(id)),
    enabled: isEdit,
  });

  const { control, handleSubmit, reset, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', contact_name: '', phone: '', email: '', address: '' },
  });

  useEffect(() => {
    const s = existing.data;
    if (s) {
      reset({
        name: s.name,
        contact_name: s.contact_name ?? '',
        phone: s.phone ?? '',
        email: s.email ?? '',
        address: s.address ?? '',
      });
    }
  }, [existing.data, reset]);

  const onSubmit = async (values: FormValues) => {
    try {
      const payload = {
        name: values.name.trim(),
        contact_name: values.contact_name?.trim() || null,
        phone: values.phone?.trim() || null,
        email: values.email?.trim() || null,
        address: values.address?.trim() || null,
      };
      if (isEdit) {
        await supplierService.updateSupplier(String(id), payload);
        toast('Supplier diperbarui.', 'success');
      } else {
        await supplierService.createSupplier(payload);
        toast('Supplier ditambahkan.', 'success');
      }
      qc.invalidateQueries({ queryKey: ['suppliers'] });
      qc.invalidateQueries({ queryKey: ['supplier', id] });
      router.back();
    } catch (err) {
      toast(mapError(err).message, 'error');
    }
  };

  if (isEdit && existing.isLoading) {
    return (
      <Screen>
        <Header title="Supplier" showBack />
        <LoadingState />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Header title={isEdit ? 'Edit Supplier' : 'Supplier Baru'} showBack />
      <Controller control={control} name="name" render={({ field, fieldState }) => (
        <Input label="Nama Supplier" value={field.value} onChangeText={field.onChange} error={fieldState.error?.message} placeholder="PT Sinar Listrik" />
      )} />
      <Controller control={control} name="contact_name" render={({ field }) => (
        <Input label="Nama Kontak" value={field.value} onChangeText={field.onChange} placeholder="Budi" />
      )} />
      <Controller control={control} name="phone" render={({ field }) => (
        <Input label="Telepon" value={field.value} onChangeText={field.onChange} placeholder="0812…" keyboardType="phone-pad" leftIcon="call-outline" />
      )} />
      <Controller control={control} name="email" render={({ field }) => (
        <Input label="Email" value={field.value} onChangeText={field.onChange} placeholder="sales@supplier.id" autoCapitalize="none" keyboardType="email-address" leftIcon="mail-outline" />
      )} />
      <Controller control={control} name="address" render={({ field }) => (
        <Input label="Alamat" value={field.value} onChangeText={field.onChange} placeholder="Jl. Industri No. 1" multiline numberOfLines={3} />
      )} />
      <Button title={isEdit ? 'Simpan Perubahan' : 'Simpan Supplier'} icon="checkmark-circle-outline" onPress={handleSubmit(onSubmit)} loading={formState.isSubmitting} fullWidth />
      <View style={styles.bottomSpace} />
    </Screen>
  );
}

const styles = StyleSheet.create({ bottomSpace: { height: spacing['3xl'] } });
