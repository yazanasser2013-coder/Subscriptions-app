// util/notifications.ts
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export async function ensureNotificationPermission(): Promise<boolean> {
  const { status } = await Notifications.getPermissionsAsync();
  if (status === 'granted') return true;

  const { status: reqStatus } = await Notifications.requestPermissionsAsync();
  return reqStatus === 'granted';
}

export async function scheduleSubscriptionReminder(
  name: string,
  dateISO: string
) {
  const ok = await ensureNotificationPermission();
  if (!ok) return;

  const triggerDate = new Date(dateISO);
  triggerDate.setDate(triggerDate.getDate() - 5);
  triggerDate.setHours(10, 0, 0, 0);

  if (triggerDate <= new Date()) return;        // الوقت فات

  await Notifications.scheduleNotificationAsync({
  content: {
    title: 'تذكير اشتراك',
    body: `باقٍ 5 أيام على تجديد اشتراك ${name}`,
    sound: 'default',
  },
  trigger: {
    type: Notifications.SchedulableTriggerInputTypes.DATE,
    date: triggerDate,
  },
});
}

export async function rescheduleAll(
  subs: { name: string; startDate: string }[]
) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  subs.forEach((s) => scheduleSubscriptionReminder(s.name, s.startDate));
}
