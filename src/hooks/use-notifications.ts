import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

// Tampilkan notifikasi saat aplikasi di foreground.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export interface NotificationApi {
  granted: boolean;
  permissionDenied: boolean;
  requestPermission: () => Promise<boolean>;
  notify: (title: string, body: string, data?: Record<string, unknown>) => Promise<void>;
}

async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync('default', {
    name: 'VoltStore',
    // eslint-disable-next-line import/namespace
    importance: Notifications.AndroidImportance.DEFAULT,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#2563EB',
  });
}

export function useNotifications(): NotificationApi {
  const [granted, setGranted] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      await ensureAndroidChannel();
      const settings = await Notifications.getPermissionsAsync();
      if (!mounted) return;
      setGranted(settings.granted);
      setPermissionDenied(settings.granted === false && settings.canAskAgain === false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const requestPermission = async (): Promise<boolean> => {
    await ensureAndroidChannel();
    const settings = await Notifications.requestPermissionsAsync();
    setGranted(settings.granted);
    setPermissionDenied(settings.granted === false && settings.canAskAgain === false);
    return settings.granted;
  };

  const notify = async (title: string, body: string, data: Record<string, unknown> = {}) => {
    await Notifications.scheduleNotificationAsync({
      content: { title, body, data },
      trigger: null,
    });
  };

  return { granted, permissionDenied, requestPermission, notify };
}

/**
 * Notifikasi lokal generik (tanpa hook) untuk dipakai di luar komponen.
 */
export async function notifyLocal(title: string, body: string, data: Record<string, unknown> = {}) {
  await Notifications.scheduleNotificationAsync({ content: { title, body, data }, trigger: null });
}
