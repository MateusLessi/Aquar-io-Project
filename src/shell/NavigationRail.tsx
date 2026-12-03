import { useRouter } from 'expo-router';
import { TabTrigger } from 'expo-router/ui';
import { Plus, Settings, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View, type PressableProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Text,
  chrome,
  haptics,
  radius,
  spacing,
  useKeyboardFocus,
  useTheme,
} from '@/design-system';

import type { Destination } from './destinations';

type NavigationRailProps = {
  destinations: Destination[];
  onCreate: () => void;
};

/**
 * Tablets in portrait and unfolded foldables: a slim rail on the near-black, with icons and
 * short labels, leaving more room for content than the full sidebar. The active item is a
 * graphite square with a bar in the highlight color, like the sidebar's piece (Fase 6).
 */
export function NavigationRail({ destinations, onCreate }: NavigationRailProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const router = useRouter();

  return (
    <View
      style={[
        styles.root,
        { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.md },
      ]}
    >
      <View style={styles.panel}>
        <Pressable
          onPress={onCreate}
          accessibilityRole="button"
          accessibilityLabel="Criar"
          style={({ pressed }) => [
            styles.create,
            { backgroundColor: pressed ? colors.energyPressed : colors.energy },
          ]}
        >
          <Plus size={26} strokeWidth={2.4} color={colors.onEnergy} />
        </Pressable>

        <View accessibilityRole="tablist" style={styles.items}>
          {destinations.map((destination) => (
            <TabTrigger key={destination.name} name={destination.name} asChild>
              <RailItem icon={destination.icon} label={destination.label} />
            </TabTrigger>
          ))}
        </View>

        <Pressable
          onPress={() => router.navigate('/profile/settings')}
          accessibilityRole="button"
          accessibilityLabel="Ajustes"
          style={({ pressed }) => [
            styles.gear,
            { backgroundColor: pressed ? colors.deepAccentSoft : 'transparent' },
          ]}
        >
          <Settings size={22} color={colors.onDeepSecondary} />
        </Pressable>
      </View>
    </View>
  );
}

type RailItemProps = Omit<PressableProps, 'children' | 'style'> & {
  icon: LucideIcon;
  label: string;
  /** Injected by TabTrigger. */
  isFocused?: boolean;
};

function RailItem({ icon: Icon, label, isFocused = false, onPress, ...rest }: RailItemProps) {
  const { colors } = useTheme();
  const { focused: keyboardFocused, handlers: focus } = useKeyboardFocus();

  return (
    <Pressable
      {...rest}
      onPress={(event) => {
        if (!isFocused) haptics.selection();
        onPress?.(event);
      }}
      onPressIn={focus.onPressIn}
      onPressOut={focus.onPressOut}
      onFocus={focus.onFocus}
      onBlur={focus.onBlur}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: isFocused }}
      aria-selected={isFocused}
      style={styles.item}
    >
      <View
        style={[
          styles.icon,
          // The active item: a graphite piece with the highlight under it.
          isFocused && { backgroundColor: colors.selected, borderColor: colors.glassBorder },
          keyboardFocused && {
            outlineColor: colors.energy,
            outlineWidth: 2,
            outlineStyle: 'solid',
          },
        ]}
      >
        <Icon
          size={24}
          strokeWidth={isFocused ? 2.2 : 1.8}
          color={isFocused ? colors.textPrimary : colors.textSecondary}
        />
        {isFocused ? <View style={[styles.edge, { backgroundColor: colors.energy }]} /> : null}
      </View>
      <Text
        variant="caption"
        tone={isFocused ? 'primary' : 'secondary'}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { width: chrome.railWidth, paddingLeft: spacing.md },
  panel: { flex: 1, alignItems: 'center', paddingVertical: spacing.lg },
  create: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  items: { marginTop: spacing.xxl, gap: spacing.md, alignItems: 'center' },
  gear: {
    marginTop: 'auto',
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  item: { alignItems: 'center', gap: spacing.xs, minWidth: 64 },
  icon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  edge: {
    position: 'absolute',
    bottom: 0,
    left: 14,
    right: 14,
    height: 3,
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
  },
});
