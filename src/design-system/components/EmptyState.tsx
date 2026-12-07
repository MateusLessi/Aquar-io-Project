import type { LucideIcon } from 'lucide-react-native';
import { useEffect } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '../theme/ThemeProvider';
import { spacing } from '../tokens';
import { Button } from './Button';
import { Text } from './Text';

const ICON_SIZE = 76;
const KOI_SIZE = 116;
// The koi of the logo, seen from above like every creature (Fase 6).
const koi = require('../assets/brand/koi.png');

export type EmptyStateProps = {
  /** For problems (an error, something deleted). Without it, the koi swims in. */
  icon?: LucideIcon;
  title: string;
  message: string;
  action?: { label: string; onPress: () => void };
};

/** Shown when a screen has nothing to list yet: calm, specific, and pointing to the next step. */
export function EmptyState({ icon: Icon, title, message, action }: EmptyStateProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.root}>
      {Icon ? (
        <View style={styles.halo}>
          <View
            style={[
              styles.icon,
              { backgroundColor: colors.surfaceRaised, borderColor: colors.glassBorder },
            ]}
          >
            <Icon size={32} strokeWidth={1.7} color={colors.textSecondary} />
          </View>
        </View>
      ) : (
        <Koi />
      )}
      <Text variant="title2" style={styles.center}>
        {title}
      </Text>
      <Text variant="callout" tone="secondary" style={[styles.center, styles.message]}>
        {message}
      </Text>
      {action ? (
        <View style={styles.action}>
          <Button label={action.label} variant="secondary" onPress={action.onPress} />
        </View>
      ) : null}
    </View>
  );
}

/**
 * The koi from the logo, seen from above over its shadow on the bottom, swaying as it swims in
 * place (still with Reduce Motion). Decorative.
 */
function Koi() {
  const { colors, reduceMotion } = useTheme();
  const sway = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) return;
    sway.set(
      withRepeat(withTiming(1, { duration: 3200, easing: Easing.inOut(Easing.sin) }), -1, true),
    );
    return () => cancelAnimation(sway);
  }, [sway, reduceMotion]);
  const fish = useAnimatedStyle(() => ({
    transform: [
      { translateX: (sway.get() - 0.5) * 6 },
      { translateY: (sway.get() - 0.5) * -4 },
      { rotate: `${(sway.get() - 0.5) * 8}deg` },
    ],
  }));
  const shadow = useAnimatedStyle(() => ({
    transform: [{ translateX: 8 + (sway.get() - 0.5) * 4 }, { translateY: 10 }],
  }));
  return (
    <View
      style={styles.koi}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View style={[StyleSheet.absoluteFill, shadow]}>
        <Image
          source={koi}
          style={[styles.koiImage, styles.koiShadow, { tintColor: colors.shadow }]}
          resizeMode="contain"
        />
      </Animated.View>
      <Animated.View style={fish}>
        <Image source={koi} style={styles.koiImage} resizeMode="contain" />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', paddingVertical: spacing.huge, paddingHorizontal: spacing.xl },
  halo: { padding: 10, marginBottom: spacing.xl },
  icon: {
    width: ICON_SIZE,
    height: ICON_SIZE,
    borderRadius: ICON_SIZE / 2,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  koi: { width: KOI_SIZE, height: KOI_SIZE, marginBottom: spacing.lg },
  koiImage: { width: KOI_SIZE, height: KOI_SIZE },
  koiShadow: { opacity: 0.4 },
  center: { textAlign: 'center' },
  message: { marginTop: spacing.sm, maxWidth: 340 },
  action: { marginTop: spacing.xl },
});
