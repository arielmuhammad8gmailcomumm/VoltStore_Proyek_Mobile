import { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Card, Header, Input, LoadingState, Screen, Select, Text } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/AuthContext';
import { productService } from '@/services/productService';
import { mapError } from '@/services/_helpers';
import { toast } from '@/stores/toast';

const numeric = (label: string) =>
  z
    .string()
    .min(1, `${label} wajib diisi`)
    .refine((v) => !Number.isNaN(Number(v)) && Number(v) >= 0, `${label} tidak valid`);

const schema = z.object({
  name: z.string().min(2, 'Nama minimal 2 karakter'),
  barcode: z.string().optional(),
  category_id: z.string(),
  brand: z.string().optional(),
  specification: z.string().optional(),
  unit: z.string().min(1, 'Satuan wajib diisi'),
  cost_price: numeric('Harga modal'),
  sale_price: numeric('Harga jual'),
  min_stock: numeric('Stok minimum'),
  stock_quantity: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export default function ProductForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEdit = Boolean(id);
  const router = useRouter();
  const qc = useQueryClient();
  const { role } = useAuth();

  const categories = useQuery({ queryKey: ['categories'], queryFn: () => productService.listCategories() });
  const existing = useQuery({
    queryKey: ['product', id],
    queryFn: () => productService.getProduct(String(id)),
    enabled: isEdit,
  });

  const { control, handleSubmit, reset, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      barcode: '',
      category_id: 'none',
      brand: '',
      specification: '',
      unit: 'pcs',
      cost_price: '0',
      sale_price: '0',
      min_stock: '0',
      stock_quantity: '0',
    },
  });

  useEffect(() => {
    const p = existing.data;
    if (p) {
      reset({
        name: p.name,
        barcode: p.barcode ?? '',
        category_id: p.category_id ?? 'none',
        brand: p.brand ?? '',
        specification: p.specification ?? '',
        unit: p.unit,
        cost_price: String(p.cost_price),
        sale_price: String(p.sale_price),
        min_stock: String(p.min_stock),
        stock_quantity: String(p.stock_quantity),
      });
    }
  }, [existing.data, reset]);

  const categoryOptions = useMemo(
    () => [
      { label: 'Tanpa Kategori', value: 'none' },
      ...(categories.data ?? []).map((c) => ({ label: c.name, value: c.id })),
    ],
    [categories.data]
  );

  if (role !== 'owner') {
    return (
      <Screen>
        <Header title="Akses Ditolak" showBack />
        <Card style={styles.warn}>
          <Text variant="bodySm">Hanya Owner yang dapat menambah atau mengubah produk dan harga.</Text>
        </Card>
      </Screen>
    );
  }

  const onSubmit = async (values: FormValues) => {
    try {
      const payload = {
        name: values.name.trim(),
        barcode: values.barcode?.trim() ? values.barcode.trim() : null,
        category_id: values.category_id === 'none' ? null : values.category_id,
        brand: values.brand?.trim() || null,
        specification: values.specification?.trim() || null,
        unit: values.unit.trim(),
        cost_price: Number(values.cost_price),
        sale_price: Number(values.sale_price),
        min_stock: Number(values.min_stock),
      };
      if (isEdit) {
        await productService.updateProduct(String(id), payload);
        toast('Produk diperbarui.', 'success');
      } else {
        await productService.createProduct({ ...payload, stock_quantity: Number(values.stock_quantity) || 0 });
        toast('Produk ditambahkan.', 'success');
      }
      qc.invalidateQueries({ queryKey: ['products'] });
      qc.invalidateQueries({ queryKey: ['product', id] });
      qc.invalidateQueries({ queryKey: ['low-stock'] });
      qc.invalidateQueries({ queryKey: ['owner-dashboard'] });
      router.back();
    } catch (err) {
      toast(mapError(err).message, 'error');
    }
  };

  if (isEdit && existing.isLoading) {
    return (
      <Screen>
        <Header title="Produk" showBack />
        <LoadingState />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Header title={isEdit ? 'Edit Produk' : 'Produk Baru'} subtitle={isEdit ? existing.data?.name : 'Tambah ke katalog'} showBack />

      <Controller control={control} name="name" render={({ field, fieldState }) => (
        <Input label="Nama Produk" value={field.value} onChangeText={field.onChange} error={fieldState.error?.message} placeholder="Kabel NYM 2x1.5" />
      )} />
      <Controller control={control} name="barcode" render={({ field }) => (
        <Input label="Barcode (opsional)" value={field.value} onChangeText={field.onChange} placeholder="899…" keyboardType="number-pad" leftIcon="barcode-outline" />
      )} />
      <Controller control={control} name="category_id" render={({ field }) => (
        <Select label="Kategori" value={field.value} options={categoryOptions} onChange={field.onChange} />
      )} />
      <Controller control={control} name="brand" render={({ field }) => (
        <Input label="Merek" value={field.value} onChangeText={field.onChange} placeholder="Philips" />
      )} />
      <Controller control={control} name="specification" render={({ field }) => (
        <Input label="Spesifikasi" value={field.value} onChangeText={field.onChange} placeholder="Lampu LED 12W E27" />
      )} />
      <Controller control={control} name="unit" render={({ field, fieldState }) => (
        <Input label="Satuan" value={field.value} onChangeText={field.onChange} error={fieldState.error?.message} placeholder="pcs / roll / batang" />
      )} />
      <Controller control={control} name="cost_price" render={({ field, fieldState }) => (
        <Input label="Harga Modal (Rp)" value={field.value} onChangeText={field.onChange} error={fieldState.error?.message} keyboardType="number-pad" />
      )} />
      <Controller control={control} name="sale_price" render={({ field, fieldState }) => (
        <Input label="Harga Jual (Rp)" value={field.value} onChangeText={field.onChange} error={fieldState.error?.message} keyboardType="number-pad" />
      )} />
      <Controller control={control} name="min_stock" render={({ field, fieldState }) => (
        <Input label="Stok Minimum" value={field.value} onChangeText={field.onChange} error={fieldState.error?.message} keyboardType="number-pad" />
      )} />
      {!isEdit ? (
        <Controller control={control} name="stock_quantity" render={({ field }) => (
          <Input label="Stok Awal" value={field.value} onChangeText={field.onChange} keyboardType="number-pad" hint="Stok awal dicatat sebagai pergerakan stok." />
        )} />
      ) : null}

      <Button
        title={isEdit ? 'Simpan Perubahan' : 'Simpan Produk'}
        icon="checkmark-circle-outline"
        onPress={handleSubmit(onSubmit)}
        loading={formState.isSubmitting}
        fullWidth
      />
      <View style={styles.bottomSpace} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  warn: { backgroundColor: colors.dangerLight },
  bottomSpace: { height: spacing['3xl'] },
});
