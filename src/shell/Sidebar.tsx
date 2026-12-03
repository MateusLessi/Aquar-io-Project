import { useGlobalSearchParams, usePathname, useRouter } from 'expo-router';
import { TabTrigger } from 'expo-router/ui';
import { Plus, type LucideIcon } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, View, type PressableProps } from 'react-native';
import { useEffect, useState } from 'react';
import Animated, {
  FadeInUp,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BrandLockup,
  Button,
  Text,
  springs,
  chrome,
  haptics,
  radius,
  spacing,
  useKeyboardFocus,
  useTheme,
  withAlpha,
} from '@/design-system';

import { aquariumTab, aquariumTabs } from './aquarium/AquariumScreen';
import type { Destination } from './destinations';
import { NowCard } from './nav/NowCard';
import { ProfileChip } from './nav/ProfileChip';

type SidebarProps = {
  destinations: Destination[];
  onCreate: () => void;
};

const ITEM_HEIGHT = 44;

/**
 * Tablets in landscape and desktop (Fase 6, the kit in the dark): a flat column on the
 * near-black, beside the content panel. The active item is a graphite piece with a bar in the
 * highlight color at its edge, and it slides to the item you pick. The Aquarium opens its
 * sections right under it; "Agora" shows what is on and the habit of the moment; you sit at the
 * bottom, with the gear to Ajustes. The profile is reached from there, not from a tab.
 */
export function Sidebar({ destinations, onCreate }: SidebarProps) {
  const insets = useSafeAreaInsets();
  const { reduceMotion, colors } = useTheme();
  const sectionLine = colors.separator;
  // Where each item sits, so the active piece can slide to it.
  const [rows, setRows] = useState<Record<string, number>>({});
  const [active, setActive] = useState<string | null>(null);
  const top = useSharedValue(-1);
  const target = active ? rows[active] : undefined;
  useEffect(() => {
    if (target === undefined) return;
    top.set(top.get() < 0 || reduceMotion ? target : withSpring(target, springs.responsive));
  }, [target, top, reduceMotion]);
  const pieceStyle = useAnimatedStyle(() => ({
    opacity: top.get() < 0 ? 0 : 1,
    transform: [{ translateY: Math.max(0, top.get()) }],
  }));
  const pathname = usePathname();
  const params = useGlobalSearchParams<{ tab?: string }>();
  const inAquarium = pathname === '/aquarium' || pathname.startsWith('/aquarium/');
  const section = pathname === '/aquarium' ? aquariumTab(params.tab) : null;

  return (
    <View
      style={[
        styles.root,
        { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.md },
      ]}
    >
      <View style={styles.panel}>
        <View style={styles.brand}>
          <BrandLockup height={44} />
        </View>

        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          <View accessibilityRole="tablist" style={styles.items}>
            {/* The active piece, under the items: graphite, with the highlight at its edge. */}
            <Animated.View
              pointerEvents="none"
              style={[
                styles.piece,
                { backgroundColor: colors.selected, borderColor: colors.glassBorder },
                pieceStyle,
              ]}
            >
              <View style={[styles.edge, { backgroundColor: colors.energy }]} />
            </Animated.View>
            {destinations
              .filter((d) => d.name !== 'profile')
              .map((destination) => (
                <View
                  key={destination.name}
                  onLayout={(e) => {
                    const y = e.nativeEvent.layout.y;
                    setRows((r) =>
                      r[destination.name] === y ? r : { ...r, [destination.name]: y },
                    );
                  }}
                >
                  <TabTrigger name={destination.name} asChild>
                    <SidebarItem
                      icon={destination.icon}
                      label={destination.label}
                      onActive={() => setActive(destination.name)}
                    />
                  </TabTrigger>
                  {destination.name === 'aquarium' && inAquarium ? (
                    <Animated.View
                      entering={reduceMotion ? undefined : FadeInUp.springify().damping(18)}
                      exiting={reduceMotion ? undefined : FadeOut.duration(120)}
                      style={[styles.sections, { borderLeftColor: sectionLine }]}
                    >
                      {aquariumTabs.map((tab) => (
                        <SectionItem
                          key={tab.value}
                          icon={tab.icon}
                          label={tab.label}
                          selected={section === tab.value}
                          tab={tab.value}
                        />
                      ))}
                    </Animated.View>
                  ) : null}
                </View>
              ))}
          </View>

          <View style={styles.footer}>
            <NowCard />
            <Button label="Criar" variant="energy" icon={Plus} block onPress={onCreate} />
            <ProfileChip />
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

type SidebarItemProps = Omit<PressableProps, 'children' | 'style'> & {
  icon: LucideIcon;
  label: string;
  /** Tells the sidebar this item became the active one (to move the piece). */
  onActive: () => void;
  /** Injected by TabTrigger. */
  isFocused?: boolean;
};

function SidebarItem({
  icon: Icon,
  label,
  isFocused = false,
  onActive,
  ...rest
}: SidebarItemProps) {
  const { colors } = useTheme();
  useEffect(() => {
    if (isFocused) onActive();
  }, [isFocused, onActive]);
  const { focused: keyboardFocused, handlers: focus } = useKeyboardFocus();

  return (
    <Pressable
      {...rest}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: isFocused }}
      aria-selected={isFocused}
      onPressIn={focus.onPressIn}
      onPressOut={focus.onPressOut}
      onFocus={focus.onFocus}
      onBlur={focus.onBlur}
      style={({ pressed }) => [
        styles.item,
        {
          backgroundColor: !isFocused && pressed ? withAlpha(colors.onDeep, 0.05) : 'transparent',
        },
        keyboardFocused && {
          outlineColor: colors.energy,
          outlineWidth: 2,
          outlineStyle: 'solid',
        },
      ]}
    >
      <Icon
        size={20}
        strokeWidth={isFocused ? 2.1 : 1.7}
        color={isFocused ? colors.textPrimary : colors.textSecondary}
      />
      <Text variant={isFocused ? 'bodyStrong' : 'body'} tone={isFocused ? 'primary' : 'secondary'}>
        {label}
      </Text>
    </Pressable>
  );
}

/** One of the Aquarium's sections, under it in the sidebar. */
function SectionItem({
  icon: Icon,
  label,
  selected,
  tab,
}: {
  icon: LucideIcon;
  label: string;
  selected: boolean;
  tab: string;
}) {
  const router = useRouter();
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={() => {
        if (!selected) haptics.selection();
        router.navigate({ pathname: '/aquarium', params: { tab } });
      }}
      accessibilityRole="link"
      accessibilityLabel={`Aquário: ${label}`}
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.section,
        {
          backgroundColor: selected
            ? colors.selected
            : pressed
              ? withAlpha(colors.onDeep, 0.05)
              : 'transparent',
        },
      ]}
    >
      <Icon size={17} color={selected ? colors.onDeep : colors.onDeepSecondary} />
      <Text variant="callout" tone={selected ? 'onDeep' : 'onDeepSecondary'}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { width: chrome.sidebarWidth, paddingLeft: spacing.md },
  panel: { flex: 1, paddingLeft: spacing.sm, paddingTop: spacing.lg, paddingBottom: spacing.sm },
  piece: {
    position: 'absolute',
    left: 0,
    right: spacing.md,
    top: 0,
    height: ITEM_HEIGHT,
    borderRadius: radius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  // The highlight: a thin bar at the piece's right edge.
  edge: {
    position: 'absolute',
    right: 0,
    top: 10,
    bottom: 10,
    width: 3,
    borderTopLeftRadius: 2,
    borderBottomLeftRadius: 2,
  },
  brand: { paddingHorizontal: spacing.sm, paddingBottom: spacing.md },
  scroll: { flex: 1, marginTop: spacing.sm },
  scrollContent: { flexGrow: 1, paddingTop: spacing.xs },
  items: { gap: 2 },
  sections: {
    marginLeft: spacing.lg,
    marginRight: spacing.md,
    marginTop: spacing.xs,
    marginBottom: spacing.xs,
    paddingLeft: spacing.sm,
    borderLeftWidth: 1,
    gap: 2,
  },
  section: {
    minHeight: 38,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  item: {
    height: ITEM_HEIGHT,
    marginRight: spacing.md,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  footer: { marginTop: 'auto', paddingTop: spacing.lg, paddingRight: spacing.md, gap: spacing.sm },
});
