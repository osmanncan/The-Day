import { router } from 'expo-router';
import { Button, Header, Screen, Txt } from '@/shared/ui';
export default function NotFound() { return <Screen><Header title="Burada bir plan yok." /><Txt style={{ marginBottom: 24 }}>Aradığın sayfa bulunamadı.</Txt><Button title="Takvime dön" onPress={() => router.replace('/')} /></Screen>; }
