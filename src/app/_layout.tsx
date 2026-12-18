
import { Stack } from 'expo-router';
import { useNotifications } from '../hooks/useNotifications';

export default function RootLayout() {
  const { expoPushToken } = useNotifications();

  console.log('Registered token:', expoPushToken);

  return <Stack screenOptions={{ headerShown: false }} />
}