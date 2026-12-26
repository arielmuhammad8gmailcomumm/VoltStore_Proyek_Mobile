import { Tabs } from 'expo-router/js-tabs';
import Ionicons from '@expo/vector-icons/Ionicons';
import { tabScreenOptions } from '@/components/navigation/tabOptions';

export default function WarehouseLayout() {
  return (
    <Tabs screenOptions={tabScreenOptions}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Beranda', tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" color={color as string} size={size} /> }}
      />
      <Tabs.Screen
        name="stock"
        options={{ title: 'Stok', tabBarIcon: ({ color, size }) => <Ionicons name="cube-outline" color={color as string} size={size} /> }}
      />
      <Tabs.Screen
        name="receipts"
        options={{ title: 'Penerimaan', tabBarIcon: ({ color, size }) => <Ionicons name="download-outline" color={color as string} size={size} /> }}
      />
      <Tabs.Screen
        name="corrections"
        options={{ title: 'Koreksi', tabBarIcon: ({ color, size }) => <Ionicons name="swap-horizontal-outline" color={color as string} size={size} /> }}
      />
      <Tabs.Screen
        name="account"
        options={{ title: 'Akun', tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" color={color as string} size={size} /> }}
      />
    </Tabs>
  );
}
