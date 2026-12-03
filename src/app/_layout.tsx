import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { CloudAlert } from 'lucide-react-native';
import { useEffect } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { appFonts, EmptyState, OceanBackground, ThemeProvider, useTheme } from '@/design-system';
import {
  AppDataProvider,
  saveAccessibility,
  saveAccent,
  saveTextScale,
  saveZone,
  useAppDataBootstrap,
} from '@/shell/AppData';
import { HabitSourcesProvider } from '@/shell/connections/HabitSourcesProvider';
import { ZoneTheme } from '@/shell/theme/ZoneTheme';

// Keep the splash screen until fonts and data are ready, so nothing flashes.
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(appFonts);
  const boot = useAppDataBootstrap();
  const fontsSettled = fontsLoaded || Boolean(fontError);
  const settled = fontsSettled && boot.status !== 'loading';

  useEffect(() => {
    if (fontError) console.warn('Fonts failed to load; falling back to system fonts.', fontError);
    if (boot.status === 'error') console.error('Could not open the database.', boot.error);
    if (settled) SplashScreen.hideAsync().catch(() => {});
  }, [fontError, boot, settled]);

  if (!settled) return null;

  if (boot.status !== 'ready') {
    return (
      <ThemeProvider>
        <StartupError onRetry={boot.status === 'error' ? boot.retry : undefined} />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider
      initialAccessibility={boot.data.accessibility}
      onAccessibilityChange={(key, value) => {
        saveAccessibility(boot.data, key, value).catch((error: unknown) =>
          console.warn('Could not save the accessibility choice.', error),
        );
      }}
      initialZone={boot.data.zone}
      onZoneChange={(zone) => {
        saveZone(boot.data, zone).catch((error: unknown) =>
          console.warn('Could not save the zone.', error),
        );
      }}
      initialAccent={boot.data.accent}
      onAccentChange={(accent) => {
        saveAccent(boot.data, accent).catch((error: unknown) =>
          console.warn('Could not save the highlight color.', error),
        );
      }}
      initialTextScale={boot.data.textScale}
      onTextScaleChange={(scale) => {
        saveTextScale(boot.data, scale).catch((error: unknown) =>
          console.warn('Could not save the text size.', error),
        );
      }}
    >
      <AppDataProvider data={boot.data}>
        <ZoneTheme />
        <HabitSourcesProvider>
          <ThemedStack />
        </HabitSourcesProvider>
      </AppDataProvider>
    </ThemeProvider>
  );
}

function ThemedStack() {
  const { colors } = useTheme();

  return (
    <>
      {/* One look, dark: light status bar text. */}
      <StatusBar style="light" />
      {/* Drag and drop (modo Conectar) needs the gesture system at the root. */}
      <GestureHandlerRootView style={styles.fill}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.surfaceBase },
          }}
        />
      </GestureHandlerRootView>
    </>
  );
}

/**
 * On the web, inside another site's frame (e.g. a hosting dashboard's preview), the browser may
 * not give the app its own storage, so say so. (The database works on any page of its own: it
 * only uses SQLite's async calls, which need no special headers.)
 */
function webInFrame(): boolean {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function StartupError({ onRetry }: { onRetry?: () => void }) {
  const inFrame = webInFrame();
  return (
    <OceanBackground>
      <View style={styles.center}>
        <EmptyState
          icon={CloudAlert}
          title="Não foi possível abrir seus dados"
          message={
            inFrame
              ? 'Abra o Aquar.io numa aba própria, fora de pré-visualizações e de outros sites.'
              : 'Não deu para abrir o banco de dados. Seus dados continuam salvos.'
          }
          action={onRetry ? { label: 'Tentar de novo', onPress: onRetry } : undefined}
        />
      </View>
    </OceanBackground>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center' },
  fill: { flex: 1 },
});
