import { Platform } from 'react-native';
import { isRunningInExpoGo, requireOptionalNativeModule } from 'expo';
import * as Notifications from 'expo-notifications';
import { AndroidImportance, IosAuthorizationStatus } from 'expo-notifications';
import type { CalendarEvent } from '@/features/calendar/types';
import { reminderDates } from './schedule';
import type { ReminderPermissions } from './permissions';
import { effectiveReminderSound, hasPackagedReminderSounds, reminderSounds, type ReminderSound } from './sounds';

const source = 'calendar-event-reminder';
const testIdentifier = 'the-day-reminder-test';
export const remindersSupported = true;
const nativeApplication = requireOptionalNativeModule<Pick<typeof import('expo-application'), 'nativeApplicationVersion'>>('ExpoApplication');
export const customReminderSoundsAvailable = !isRunningInExpoGo() && hasPackagedReminderSounds(nativeApplication?.nativeApplicationVersion);

Notifications.setNotificationHandler({
  handleNotification: async ({ request }) => ({
    shouldShowBanner: true, shouldShowList: true,
    shouldPlaySound: request.content.data?.reminderSound !== 'silent', shouldSetBadge: false,
  }),
});

function allowed(permission: Notifications.NotificationPermissionsStatus) {
  if (!permission.ios) return permission.granted;
  return [IosAuthorizationStatus.AUTHORIZED, IosAuthorizationStatus.PROVISIONAL, IosAuthorizationStatus.EPHEMERAL]
    .includes(permission.ios.status);
}

async function ensureChannel(sound: ReminderSound) {
  if (Platform.OS !== 'android') return;
  const option = reminderSounds[sound];
  await Notifications.setNotificationChannelAsync(option.channel, {
    name: sound === 'default' ? 'Takvim hatırlatıcıları' : `Takvim hatırlatıcıları · ${option.title}`,
    importance: sound === 'silent' ? AndroidImportance.LOW : AndroidImportance.HIGH,
    sound: option.file,
    ...(sound === 'silent' ? { enableVibrate: false } : {}),
  });
}

async function channelEnabled(sound: ReminderSound) {
  if (Platform.OS !== 'android') return true;
  const channel = await Notifications.getNotificationChannelAsync(reminderSounds[sound].channel);
  return channel?.importance !== AndroidImportance.NONE;
}

export async function getReminderPermissions(sound: ReminderSound): Promise<ReminderPermissions> {
  const [permission, channel, exact] = await Promise.all([
    Notifications.getPermissionsAsync(),
    channelEnabled(effectiveReminderSound(sound, customReminderSoundsAvailable)),
    Platform.OS === 'android' ? Notifications.getExactAlarmPermissionsAsync() : null,
  ]);
  return {
    notification: allowed(permission) ? channel ? 'granted' : 'settings' : permission.canAskAgain ? 'ask' : 'settings',
    exactAlarm: exact ? exact.granted ? 'granted' : exact.canAskAgain ? 'ask' : 'unavailable' : null,
  };
}

export async function requestReminderPermission(sound: ReminderSound) {
  await ensureChannel(effectiveReminderSound(sound, customReminderSoundsAvailable));
  const current = await Notifications.getPermissionsAsync();
  if (!allowed(current) && current.canAskAgain) {
    await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true } });
  }
  return getReminderPermissions(sound);
}

export async function requestExactReminderPermission(sound: ReminderSound) {
  await Notifications.requestExactAlarmPermissionsAsync();
  return getReminderPermissions(sound);
}

export async function scheduleReminderTest(sound: ReminderSound) {
  if (effectiveReminderSound(sound, customReminderSoundsAvailable) !== sound) return false;
  if (!allowed(await Notifications.getPermissionsAsync())) return false;
  await ensureChannel(sound);
  if (!await channelEnabled(sound)) return false;
  await Notifications.cancelScheduledNotificationAsync(testIdentifier);
  const option = reminderSounds[sound];
  await Notifications.scheduleNotificationAsync({
    identifier: testIdentifier,
    content: { title: 'The Day · Test hatırlatıcısı', body: `Seçili bildirim sesi: ${option.title}`,
      sound: option.file ?? false, data: { reminderSound: sound } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, channelId: option.channel },
  });
  return true;
}

export function listenForReminderTest(onReceived: (sound: unknown) => void) {
  const listener = Notifications.addNotificationReceivedListener(({ request }) => {
    if (request.identifier === testIdentifier) onReceived(request.content.data?.reminderSound);
  });
  return () => listener.remove();
}

let queue = Promise.resolve();
export function syncDeviceReminders(events: readonly CalendarEvent[], enabled: boolean, preferredSound: ReminderSound, signedOut = false) {
  const operation = queue.then(async () => {
    const sound = effectiveReminderSound(preferredSound, customReminderSoundsAvailable);
    const scheduled = (await Notifications.getAllScheduledNotificationsAsync())
      .filter(item => item.content.data?.source === source);
    const desired = enabled && allowed(await Notifications.getPermissionsAsync()) && await channelEnabled(sound)
      ? reminderDates(events, new Date()) : [];
    const exact = Platform.OS === 'android' && desired.length > 0
      ? (await Notifications.getExactAlarmPermissionsAsync().catch(() => null))?.granted === true : false;
    const matches = new Map(desired.map(item => [item.key, item]));
    for (const entry of scheduled) {
      const key = entry.content.data?.key;
      if (typeof key === 'string' && matches.get(key)?.title === entry.content.title &&
          entry.content.data?.exact === exact && (entry.content.data?.reminderSound ?? 'default') === sound &&
          (sound === 'default' || entry.content.data?.channel === reminderSounds[sound].channel)) {
        matches.delete(key);
      } else {
        await Notifications.cancelScheduledNotificationAsync(entry.identifier);
      }
    }
    if (signedOut) {
      const visible = await Notifications.getPresentedNotificationsAsync();
      await Promise.all(visible.filter(item => item.request.content.data?.source === source)
        .map(item => Notifications.dismissNotificationAsync(item.request.identifier)));
    }
    if (matches.size) await ensureChannel(sound);
    const option = reminderSounds[sound];
    for (const item of matches.values()) {
      if (item.date.getTime() <= Date.now()) continue;
      await Notifications.scheduleNotificationAsync({
        content: { title: item.title, body: 'Takvim hatırlatıcısı', sound: option.file ?? false,
          data: { source, key: item.key, date: item.day, exact, reminderSound: sound, channel: option.channel } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: item.date, channelId: option.channel },
      });
    }
  });
  queue = operation.catch(() => {});
  return operation;
}
