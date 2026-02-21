import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Call this in App.js on mount
export function configureNotifications() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
}

export async function registerForPushNotifications() {
  // Request permission + get token
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return null;

  const tokenData = await Notifications.getExpoPushTokenAsync();
  return tokenData.data; // Send this to backend via POST /auth/register-device/
}

export function setupNotificationListeners(onReceived, onTapped) {
  // onReceived(notification) — app in foreground
  // onTapped(notification) — user tapped notification
  const receivedSub = Notifications.addNotificationReceivedListener(onReceived);
  const tappedSub = Notifications.addNotificationResponseReceivedListener(onTapped);

  // Return cleanup function (call in useEffect cleanup)
  return () => {
    receivedSub.remove();
    tappedSub.remove();
  };
}
