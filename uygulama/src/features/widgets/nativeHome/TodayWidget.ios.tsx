import { Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, widgetURL } from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';
import type { WidgetEnvironment } from 'expo-widgets';
import { initialHomeWidget, type HomeWidgetData } from './payload';

const TodayWidget = (props: HomeWidgetData, environment: WidgetEnvironment) => {
  'widget';
  return <VStack alignment="leading" spacing={7}
    modifiers={[containerBackground(props.background, 'widget'), widgetURL(props.url)]}>
    <Text modifiers={[font({ size: 11, weight: 'bold' }), foregroundStyle(props.accent)]}>{props.kicker}</Text>
    <Text modifiers={[font({ size: 24, weight: 'bold' }), foregroundStyle(props.foreground)]}>{props.heading}</Text>
    <Text modifiers={[font({ size: 14 }), foregroundStyle(props.foreground)]}>{props.subtitle}</Text>
    {environment.widgetFamily === 'systemMedium' && !!props.overview &&
      <Text modifiers={[font({ size: 11 }), foregroundStyle(props.foreground)]}>{props.overview}</Text>}
  </VStack>;
};

export default createWidget('TodayCalendar', TodayWidget, initialHomeWidget);
