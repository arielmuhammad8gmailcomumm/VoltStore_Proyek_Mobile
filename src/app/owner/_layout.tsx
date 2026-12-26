import { Tabs } from 'expo-router/js-tabs';
import Ionicons from '@expo/vector-icons/Ionicons';
import { tabScreenOptions } from '@/components/navigation/tabOptions';

export default function OwnerLayout() {
  return (
    <Tabs screenOptions={tabScreenOptions}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Dashboard', tabBarIcon: ({ color, size }) => <Ionicons name="grid-outline" color={color as string} size={size} /> }}
      />
      <Tabs.Screen
        name="products"
        options={{ title: 'Produk', tabBarIcon: ({ color, size }) => <Ionicons name="pricetags-outline" color={color as string} size={size} /> }}
      />
      <Tabs.Screen
        name="reports"
        options={{ title: 'Laporan', tabBarIcon: ({ color, size }) => <Ionicons name="stats-chart-outline" color={color as string} size={size} /> }}
      />
      <Tabs.Screen
        name="approvals"
        options={{ title: 'Approval', tabBarIcon: ({ color, size }) => <Ionicons name="shield-checkmark-outline" color={color as string} size={size} /> }}
      />
      <Tabs.Screen
        name="more"
        options={{ title: 'Lainnya', tabBarIcon: ({ color, size }) => <Ionicons name="ellipsis-horizontal" color={color as string} size={size} /> }}
      />
    </Tabs>
  );
}
