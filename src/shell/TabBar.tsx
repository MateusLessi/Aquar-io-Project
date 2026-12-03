import { TabTrigger } from 'expo-router/ui';
import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View, type PressableProps } from 'react-native';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import Animated, {
  LinearTransition,
  ZoomIn,
  ZoomOut,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  FloatingActionButton,
  Text,
  chrome,
  dock,
  haptics,
  spacing,
  springs,
  useTheme,
} from '@/design-system';

import type { Destination } from './destinations';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const layoutTransition = LinearTransition.springify()
  .damping(springs.responsive.damping)
  .stiffness(springs.responsive.stiffness);

/** The bar's body: where it starts (under the part of the circle above it) and its height. */
const TOP = 20;
const BODY = 64;
const CORNER = 18;
/** The active tab's circle, the gap around it and the shoulders where the opening meets the top. */
const CIRCLE = 28;
const GAP = 5;
const OPENING = CIRCLE + GAP;
const SHOULDER = 8;
/** The circle's center sits on the bar's top line, a little below it. */
const CENTER_Y = TOP + SHOULDER;
/** Room at the ends, so the first and last tabs keep a little of the bar beside them. */
const PAD = 10;

/**
 * The bar's outline: a rounded piece whose top opens into a U around the active tab's circle,
 * with a gap so the bar never touches it (from the owner's reference). Near the ends, the
 * corner and the shoulder beside the opening shrink together so the outline stays whole.
 */
export function notchPath(cx: number, width: number): string {
  'worklet';
  const bottom = TOP + BODY;
  if (cx < 0) {
    // No tab of the bar is active (a screen reached from the profile): the bar stays whole.
    return (
      `M ${CORNER} ${TOP} H ${width - CORNER} A ${CORNER} ${CORNER} 0 0 1 ${width} ${TOP + CORNER} ` +
      `V ${bottom - CORNER} A ${CORNER} ${CORNER} 0 0 1 ${width - CORNER} ${bottom} H ${CORNER} ` +
      `A ${CORNER} ${CORNER} 0 0 1 0 ${bottom - CORNER} V ${TOP + CORNER} ` +
      `A ${CORNER} ${CORNER} 0 0 1 ${CORNER} ${TOP} Z`
    );
  }
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  const fl = clamp((cx - OPENING) / (CORNER + SHOULDER));
  const fr = clamp((width - cx - OPENING) / (CORNER + SHOULDER));
  const rl = CORNER * fl;
  const kl = SHOULDER * fl;
  const rr = CORNER * fr;
  const kr = SHOULDER * fr;
  return (
    `M 0 ${TOP + rl} A ${rl} ${rl} 0 0 1 ${rl} ${TOP} ` +
    `H ${cx - OPENING - kl} Q ${cx - OPENING} ${TOP} ${cx - OPENING} ${TOP + kl} V ${CENTER_Y} ` +
    `A ${OPENING} ${OPENING} 0 0 0 ${cx + OPENING} ${CENTER_Y} V ${TOP + kr} ` +
    `Q ${cx + OPENING} ${TOP} ${cx + OPENING + kr} ${TOP} H ${width - rr} ` +
    `A ${rr} ${rr} 0 0 1 ${width} ${TOP + rr} V ${bottom - CORNER} ` +
    `A ${CORNER} ${CORNER} 0 0 1 ${width - CORNER} ${bottom} H ${CORNER} ` +
    `A ${CORNER} ${CORNER} 0 0 1 0 ${bottom - CORNER} Z`
  );
}

type TabBarProps = {
  destinations: Destination[];
  activeName: string | undefined;
  onCreate: () => void;
  /** Degrees to turn icons so they stay upright when the phone is held sideways. */
  iconRotation?: number;
};

/**
 * Phones (Fase 6, the kit in the dark): a grey bar under the content. The active tab is a
 * circle in the highlight color sitting in an opening of the bar, which slides with it from
 * tab to tab; the other tabs show their icon and name. The highlight-colored button beside it
 * creates.
 */
export function TabBar({ destinations, activeName, onCreate, iconRotation = 0 }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const { colors, reduceMotion } = useTheme();
  const showsCreate = destinations.find((d) => d.name === activeName)?.showsCreate ?? false;
  const [width, setWidth] = useState(0);
  const slot = destinations.length > 0 ? (width - PAD * 2) / destinations.length : 0;
  const index = destinations.findIndex((d) => d.name === activeName);
  const target = index >= 0 && width > 0 ? PAD + slot * index + slot / 2 : -1;
  const active = index >= 0 ? destinations[index] : undefined;

  const cx = useSharedValue(-1);
  const barWidth = useSharedValue(0);
  useEffect(() => {
    barWidth.set(width);
    if (target < 0) {
      cx.set(-1);
      return;
    }
    // The first time (or with less motion), in place; then it slides.
    cx.set(cx.get() < 0 || reduceMotion ? target : withSpring(target, springs.responsive));
  }, [target, width, cx, barWidth, reduceMotion]);

  const pathProps = useAnimatedProps(() => ({
    d: notchPath(cx.get(), barWidth.get()),
  }));
  const circleStyle = useAnimatedStyle(() => ({
    opacity: cx.get() < 0 ? 0 : 1,
    transform: [{ translateX: cx.get() - CIRCLE }],
  }));

  return (
    <View
      pointerEvents="box-none"
      style={[styles.dock, { bottom: insets.bottom + chrome.tabBarOffset }]}
    >
      <Animated.View
        layout={layoutTransition}
        style={styles.barWrap}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      >
        {width > 0 ? (
          <Svg width={width} height={TOP + BODY} style={StyleSheet.absoluteFill}>
            <AnimatedPath
              animatedProps={pathProps}
              fill={dock.fill}
              stroke={dock.line}
              strokeWidth={1}
            />
          </Svg>
        ) : null}
        {active ? (
          <Animated.View
            pointerEvents="none"
            style={[styles.circle, { backgroundColor: colors.energy }, circleStyle]}
          >
            <Upright rotation={iconRotation}>
              <active.icon size={24} strokeWidth={2.3} color={colors.onEnergy} />
            </Upright>
          </Animated.View>
        ) : null}
        <View accessibilityRole="tablist" style={styles.tabs}>
          {destinations.map((destination) => (
            <TabTrigger key={destination.name} name={destination.name} asChild>
              <TabBarButton
                icon={destination.icon}
                label={destination.label}
                rotation={iconRotation}
              />
            </TabTrigger>
          ))}
        </View>
      </Animated.View>
      {showsCreate ? (
        <Animated.View
          entering={ZoomIn.springify()}
          exiting={ZoomOut.duration(150)}
          style={styles.create}
        >
          <FloatingActionButton label="Criar" onPress={onCreate} />
        </Animated.View>
      ) : null}
    </View>
  );
}

type TabBarButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  icon: LucideIcon;
  label: string;
  rotation: number;
  /** Injected by TabTrigger. */
  isFocused?: boolean;
};

function TabBarButton({
  icon: Icon,
  label,
  rotation,
  isFocused = false,
  onPress,
  ...rest
}: TabBarButtonProps) {
  // Sideways, names would read rotated: show icons only, turned upright.
  const labelVisible = rotation === 0;
  const press = useSharedValue(1);
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ scale: press.get() }] }));

  return (
    <Pressable
      {...rest}
      onPress={(event) => {
        if (!isFocused) haptics.selection();
        onPress?.(event);
      }}
      onPressIn={() => press.set(withSpring(0.9, springs.responsive))}
      onPressOut={() => press.set(withSpring(1, springs.buoyant))}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: isFocused }}
      aria-selected={isFocused}
      style={styles.button}
    >
      {/* The active tab is drawn by the circle above; its own place stays empty. */}
      {isFocused ? null : (
        <Animated.View style={[styles.item, pressStyle]}>
          <Upright rotation={rotation}>
            <Icon size={22} strokeWidth={1.8} color={dock.icon} />
          </Upright>
          {labelVisible ? (
            <Text
              variant="caption"
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
              style={[styles.label, { color: dock.label }]}
            >
              {label}
            </Text>
          ) : null}
        </Animated.View>
      )}
    </Pressable>
  );
}

/** Turns its content with a spring, like icons in a camera app when the phone rotates. */
function Upright({ rotation, children }: { rotation: number; children: ReactNode }) {
  const angle = useSharedValue(rotation);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    angle.set(withSpring(rotation, springs.gentle));
  }, [angle, rotation]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${angle.get()}deg` }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  dock: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.md,
  },
  barWrap: { flex: 1, height: TOP + BODY },
  circle: {
    position: 'absolute',
    left: 0,
    top: CENTER_Y - CIRCLE,
    width: CIRCLE * 2,
    height: CIRCLE * 2,
    borderRadius: CIRCLE,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 4px 10px 0px rgba(0, 0, 0, 0.45)',
  },
  tabs: {
    position: 'absolute',
    left: PAD,
    right: PAD,
    top: TOP,
    height: BODY,
    flexDirection: 'row',
  },
  button: { flex: 1, height: BODY, justifyContent: 'center', alignItems: 'center' },
  item: { alignItems: 'center', gap: 3, paddingHorizontal: 2 },
  label: { fontSize: 11 },
  // Level with the bar's body.
  create: { marginBottom: (BODY - 60) / 2 },
});
