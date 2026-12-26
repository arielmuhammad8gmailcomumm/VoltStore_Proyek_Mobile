import { Tabs } from 'expo-router/js-tabs';
import Ionicons from '@expo/vector-icons/Ionicons';
import { tabScreenOptions } from '@/components/navigation/tabOptions';

export default function CashierLayout() {
  return (
    <Tabs screenOptions={tabScreenOptions}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Kasir', tabBarIcon: ({ color, size }) => <Ionicons name="cart-outline" color={color as string} size={size} /> }}
      />
      <Tabs.Screen
        name="transactions"
        options={{ title: 'Riwayat', tabBarIcon: ({ color, size }) => <Ionicons name="receipt-outline" color={color as string} size={size} /> }}
      />
      <Tabs.Screen
        name="account"
        options={{ title: 'Akun', tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" color={color as string} size={size} /> }}
      />
    </Tabs>
  );
}
