import { useCallback, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { getEditorialSlot } from '@/features/widgets/data/editorialSchedule';
import { widgets } from '@/features/widgets/data/templates';

export function useEditorialChoice() {
  const [id, setId] = useState<string | undefined>(() => getEditorialSlot(Date.now()).id);

  useFocusEffect(useCallback(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => {
      clearTimeout(timer);
      const now = Date.now();
      const slot = getEditorialSlot(now);
      setId(slot.id);
      if (slot.nextAt !== undefined) timer = setTimeout(refresh, slot.nextAt - now);
    };
    refresh();
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') refresh();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, []));

  return widgets.find(template => template.id === id);
}
