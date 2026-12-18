import * as Notifications from 'expo-notifications';
import { useEffect, useState } from 'react';
import { registerForPushNotificationsAsync } from '../services/notificationService';

export function useNotifications() {
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);

  useEffect(() => {
    let receivedSubscription:
      Notifications.EventSubscription | undefined;

    let responseSubscription:
      Notifications.EventSubscription | undefined;

    async function register() {
      try {
        const token = await registerForPushNotificationsAsync();

        setExpoPushToken(token);

        console.log('Expo Push Token:', token);

        // TODO: Send this token to your backend API.
      } catch (error) {
        console.error('Push registration failed:', error);
      }
    }

    register();

    receivedSubscription =
      Notifications.addNotificationReceivedListener(notification => {
        console.log('Notification received:', notification);
      });

    responseSubscription =
      Notifications.addNotificationResponseReceivedListener(response => {
        console.log('Notification clicked:', response);
      });

    return () => {
      receivedSubscription?.remove();
      responseSubscription?.remove();
    };
  }, []);

  return { expoPushToken };
}