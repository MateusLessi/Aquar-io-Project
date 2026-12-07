import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
  type ViewInstance,
} from 'react-native';

import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import { addDays, fromDateKey } from '@/core/dates';
import { useCalendarPrefs } from '@/core/preferences/calendarPrefs';
import {
  Button,
  IconButton,
  Text,
  haptics,
  listColors,
  radius,
  spacing,
  useBreakpoint,
  useScreenScroll,
  useTheme,
  withAlpha,
} from '@/design-system';

import {
  DRAG_STEP,
  hourRange,
  routinesOn,
  shiftTimes,
  toMinutes,
  weekDays,
  weekStartOf,
} from '../domain/schedule';
import type { RoutineToday } from '../domain/types';
import { useRoutineDone } from '../hooks/queries';

const DAY_SHORT = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
const DAY_NAMES = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const RAIL = 40;

/** What a block offers to find where it is on screen. */
export type Measurable = {
  measureInWindow: (
    callback: (x: number, y: number, width: number, height: number) => void,
  ) => void;
};

/** Lets the app shell turn week blocks into drop targets (dragging habits and lists in). */
export type WeekDropTarget = {
  /** The routine under the finger, lit up. */
  highlight: string | null;
  /** Something is picked: tapping a block places it there instead of opening the routine. */
  armed: boolean;
  register: (key: string, routineId: string, view: Measurable | null) => void;
  onPick: (routine: RoutineToday) => void;
};

export type WeekViewProps = {
  routines: RoutineToday[];
  todayKey: string;
  /** Minutes since midnight, for the "now" line. */
  nowMinutes: number;
  day: string;
  onDay: (day: string) => void;
  onOpen: (routine: RoutineToday, day: string) => void;
  /**
   * A block dragged to another time (or, with the days side by side, another day). Without it,
   * blocks don't move.
   */
  onMove?: (
    entry: RoutineToday,
    fromDay: string,
    toDay: string,
    start: string,
    end: string,
  ) => void;
  /** What sits inside a block (the habits and lists placed in the routine). */
  renderBlockExtra?: (routine: RoutineToday, day: string) => React.ReactNode;
  dropTarget?: WeekDropTarget;
  /** Under the grid (the tray of things to drag in). */
  footer?: React.ReactNode;
};

const isRoutine = (entry: RoutineToday) => !entry.source || entry.source === 'routine';

/** The whole-day things of a day (a birthday, a task due), as chips above its hours. */
function AllDayChips({
  routines,
  dayKey,
  onOpen,
  compact,
}: {
  routines: RoutineToday[];
  dayKey: string;
  onOpen: (routine: RoutineToday, day: string) => void;
  compact?: boolean;
}) {
  const { scheme } = useTheme();
  const allDay = routinesOn(routines, dayKey).filter((r) => r.allDay);
  return (
    <View style={styles.allDay}>
      {allDay.map((entry) => {
        const tone = listColors[entry.color][scheme];
        return (
          <Pressable
            key={entry.id}
            onPress={() => onOpen(entry, dayKey)}
            accessibilityRole="button"
            accessibilityLabel={`${entry.name}, ${dayLabel(dayKey)}, o dia todo`}
            style={({ pressed }) => [
              styles.allDayChip,
              {
                backgroundColor: withAlpha(tone, scheme === 'dark' ? 0.28 : 0.2),
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Text variant="caption" numberOfLines={1} style={compact && styles.small}>
              {entry.name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const dayLabel = (key: string) => {
  const d = fromDateKey(key);
  return `${DAY_NAMES[d.getDay()]}, ${d.getDate()} de ${MONTHS[d.getMonth()]}`;
};

/**
 * The week as columns of time, one per day, with each routine as a block at its hours (like a
 * planner). On a phone it is one day at a time, swiped like a carousel; wider screens show all
 * seven columns.
 */
export function WeekView(props: WeekViewProps) {
  const wide = useBreakpoint() !== 'compact';
  const { day, onDay, todayKey } = props;
  const { weekStart } = useCalendarPrefs();
  const start = weekStartOf(day, weekStart);
  const days = weekDays(start);
  const first = fromDateKey(start);
  const last = fromDateKey(days[6]!);
  const range = `${first.getDate()} ${MONTHS[first.getMonth()]} – ${last.getDate()} ${MONTHS[last.getMonth()]}`;

  return (
    <View style={styles.root}>
      <View style={styles.nav}>
        <IconButton
          icon={ChevronLeft}
          label="Semana anterior"
          onPress={() => onDay(addDays(day, -7))}
        />
        <Text variant="headline" style={styles.range} accessibilityRole="header">
          {range}
        </Text>
        <IconButton
          icon={ChevronRight}
          label="Próxima semana"
          onPress={() => onDay(addDays(day, 7))}
        />
        {weekStartOf(todayKey, weekStart) !== start || (!wide && day !== todayKey) ? (
          <Button label="Hoje" variant="ghost" onPress={() => onDay(todayKey)} />
        ) : null}
      </View>
      {wide ? <WideWeek {...props} days={days} /> : <DayCarousel {...props} days={days} />}
      {props.footer}
    </View>
  );
}

/** Tablet and PC: seven columns side by side. */
function WideWeek({ days, ...props }: WeekViewProps & { days: string[] }) {
  const { colors } = useTheme();
  const hours = hourRange(props.routines);
  const hour = 56;
  const { data: done } = useRoutineDone(days[0]!, days[6]!);
  return (
    <View>
      <View style={styles.headRow}>
        <View style={{ width: RAIL }} />
        {days.map((key) => {
          const today = key === props.todayKey;
          return (
            <Pressable
              key={key}
              onPress={() => props.onDay(key)}
              accessibilityRole="button"
              accessibilityLabel={dayLabel(key)}
              style={[styles.colHead, today && { backgroundColor: colors.deepAccentSoft }]}
            >
              <Text variant="caption" tone={today ? 'deepAccent' : 'secondary'}>
                {DAY_SHORT[fromDateKey(key).getDay()]}
              </Text>
              <Text variant="title2" tone={today ? 'deepAccent' : 'primary'}>
                {fromDateKey(key).getDate()}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {days.some((key) => routinesOn(props.routines, key).some((r) => r.allDay)) ? (
        <View style={styles.headRow}>
          <Text variant="caption" tone="tertiary" style={{ width: RAIL }}>
            Dia todo
          </Text>
          {days.map((key) => (
            <View key={key} style={styles.flex}>
              <AllDayChips routines={props.routines} dayKey={key} onOpen={props.onOpen} compact />
            </View>
          ))}
        </View>
      ) : null}
      <View style={styles.gridRow}>
        <HourRail from={hours.from} to={hours.to} hour={hour} />
        {days.map((key) => (
          <DayColumn
            key={key}
            {...props}
            days={days}
            dayKey={key}
            hours={hours}
            hour={hour}
            done={done}
            compact
          />
        ))}
      </View>
    </View>
  );
}

/** Phone: a strip of days on top and one day below, swiped sideways to move between days. */
function DayCarousel({ days, ...props }: WeekViewProps & { days: string[] }) {
  const { colors, scheme } = useTheme();
  const hours = hourRange(props.routines);
  const hour = 44;
  const { data: done } = useRoutineDone(days[0]!, days[6]!);
  const [width, setWidth] = useState(0);
  const scroller = useRef<ScrollViewInstance>(null);
  const index = Math.max(0, days.indexOf(props.day));
  const week = days[0];

  // Keep the visible page on the chosen day (tapped in the strip, "Hoje", or a new week).
  useEffect(() => {
    if (width > 0) scroller.current?.scrollTo({ x: index * width, animated: false });
  }, [index, width, week]);

  // On opening, bring the hour that matters into view (now, or the day's first routine) with an
  // hour of air below it: the grid starts early in the morning, so late in the day it sat below
  // the screen. It scrolls only as much as needed, keeping the strip of days in view if it can.
  const grid = useRef<ViewInstance>(null);
  const screen = useScreenScroll();
  const opened = useRef(false);
  const timed = routinesOn(props.routines, props.day).filter((r) => !r.allDay);
  const focusMinutes =
    props.day === props.todayKey
      ? props.nowMinutes
      : timed.length > 0
        ? Math.min(...timed.map((r) => toMinutes(r.start)))
        : null;
  useEffect(() => {
    if (opened.current || width === 0 || !screen) return;
    opened.current = true;
    if (focusMinutes === null) return;
    const below = Math.min(hours.to, focusMinutes / 60 + 1) - hours.from;
    if (below <= 0) return;
    // After the pages have laid out.
    const timer = setTimeout(() => {
      grid.current?.measureInWindow((_x, y) =>
        screen.revealWindowY(y + below * hour, { edge: 'bottom' }),
      );
    }, 120);
    return () => clearTimeout(timer);
  }, [width, screen, focusMinutes, hours.from, hours.to]);

  const onLayout = (e: LayoutChangeEvent) => {
    const next = Math.round(e.nativeEvent.layout.width);
    if (next !== width) setWidth(next);
  };
  const onSettle = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (width === 0) return;
    const page = Math.round(e.nativeEvent.contentOffset.x / width);
    const key = days[page];
    if (key && key !== props.day) props.onDay(key);
  };

  return (
    <View style={styles.carousel}>
      <View style={styles.strip}>
        {days.map((key) => {
          const selected = key === props.day;
          const today = key === props.todayKey;
          const on = routinesOn(props.routines, key);
          return (
            <Pressable
              key={key}
              onPress={() => props.onDay(key)}
              accessibilityRole="tab"
              accessibilityLabel={`${dayLabel(key)}, ${on.length} ${on.length === 1 ? 'compromisso' : 'compromissos'}`}
              accessibilityState={{ selected }}
              style={[
                styles.stripDay,
                {
                  backgroundColor: selected ? colors.selected : colors.surfacePressed,
                  borderColor: today && !selected ? colors.deepAccent : 'transparent',
                },
              ]}
            >
              <Text variant="caption" tone={selected ? 'secondary' : 'tertiary'}>
                {DAY_SHORT[fromDateKey(key).getDay()]}
              </Text>
              {/* The chosen day: the selected graphite with its number in the highlight (Fase 6). */}
              <Text variant="headline" style={selected ? { color: colors.deepAccent } : undefined}>
                {fromDateKey(key).getDate()}
              </Text>
              <View style={styles.dots}>
                {on.slice(0, 4).map((r) => (
                  <View
                    key={r.id}
                    style={[
                      styles.dot,
                      {
                        backgroundColor: selected ? colors.onSelected : listColors[r.color][scheme],
                      },
                    ]}
                  />
                ))}
              </View>
            </Pressable>
          );
        })}
      </View>
      <View onLayout={onLayout}>
        {width > 0 ? (
          <ScrollView
            // A new week starts on its selected day.
            key={days[0]}
            ref={scroller}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            contentOffset={{ x: index * width, y: 0 }}
            onMomentumScrollEnd={onSettle}
            onScrollEndDrag={onSettle}
          >
            {days.map((key) => (
              <View key={key} style={{ width }}>
                <AllDayChips routines={props.routines} dayKey={key} onOpen={props.onOpen} />
                <View ref={key === props.day ? grid : undefined} style={styles.page}>
                  <HourRail from={hours.from} to={hours.to} hour={hour} />
                  <DayColumn {...props} dayKey={key} hours={hours} hour={hour} done={done} />
                </View>
              </View>
            ))}
          </ScrollView>
        ) : null}
      </View>
    </View>
  );
}

function HourRail({ from, to, hour }: { from: number; to: number; hour: number }) {
  const labels = [];
  for (let h = from; h <= to; h += 2) labels.push(h);
  return (
    <View style={[styles.rail, { height: (to - from) * hour }]} importantForAccessibility="no">
      {labels.map((h) => (
        <Text
          key={h}
          variant="caption"
          tone="tertiary"
          style={[styles.hourLabel, { top: (h - from) * hour - 8 }]}
        >
          {String(h).padStart(2, '0')}:00
        </Text>
      ))}
    </View>
  );
}

function DayColumn({
  dayKey,
  routines,
  todayKey,
  nowMinutes,
  hours,
  hour,
  done,
  compact,
  onOpen,
  onMove,
  days,
  renderBlockExtra,
  dropTarget,
}: WeekViewProps & {
  /** The week's days, side by side: a block can be dragged to another one. */
  days?: string[];
  dayKey: string;
  hours: { from: number; to: number };
  hour: number;
  done: Map<string, number> | undefined;
  /** Narrow columns: smaller text, no extras on short blocks. */
  compact?: boolean;
}) {
  const { showTime } = useCalendarPrefs();
  const { colors, scheme } = useTheme();
  const today = dayKey === todayKey;
  const y = (minutes: number) => ((minutes - hours.from * 60) / 60) * hour;
  const lines = [];
  for (let h = hours.from; h <= hours.to; h += 2) lines.push(h);
  const on = routinesOn(routines, dayKey).filter((r) => !r.allDay);

  return (
    <View
      style={[
        styles.column,
        { height: (hours.to - hours.from) * hour },
        today && { backgroundColor: withAlpha(colors.textPrimary, 0.03) },
      ]}
    >
      {lines.map((h) => (
        <View
          key={h}
          style={[styles.line, { top: y(h * 60), backgroundColor: colors.separator }]}
        />
      ))}
      {on.map((routine) => {
        const tone = listColors[routine.color][scheme];
        const top = y(toMinutes(routine.start));
        const height = Math.max(26, y(toMinutes(routine.end)) - top - 2);
        const total = routine.items.length;
        const doneCount = today
          ? routine.items.filter((i) => i.done).length
          : Math.min(total, done?.get(`${routine.id}:${dayKey}`) ?? 0);
        const past = dayKey < todayKey || (today && routine.phase === 'past');
        const now = today && routine.phase === 'now';
        const lit = dropTarget?.highlight === routine.id;
        const status = (past || today) && total > 0 ? `${doneCount} de ${total}` : null;
        const short = height < 44;
        const key = `${routine.id}:${dayKey}`;
        // Only routines take things dropped in; events and tasks just open.
        const target = isRoutine(routine) ? dropTarget : undefined;
        const movable = onMove !== undefined && routine.source !== 'task' && !dropTarget?.armed;
        return (
          <DragBlock
            key={routine.id}
            top={top}
            height={height}
            hour={hour}
            enabled={movable}
            dayIndex={days ? days.indexOf(dayKey) : -1}
            dayCount={days?.length ?? 0}
            label={(start) => showTime(start)}
            entry={routine}
            onDrop={(delta, dayShift) => {
              const moved = shiftTimes(routine.start, routine.end, delta);
              const toDay = days?.[days.indexOf(dayKey) + dayShift] ?? dayKey;
              if (moved.start !== routine.start || toDay !== dayKey)
                onMove?.(routine, dayKey, toDay, moved.start, moved.end);
            }}
          >
            {(guard) => (
              <Pressable
                ref={
                  target
                    ? (view) => target.register(key, routine.id, view as Measurable | null)
                    : undefined
                }
                onPress={guard(() =>
                  target?.armed ? target.onPick(routine) : onOpen(routine, dayKey),
                )}
                accessibilityRole="button"
                accessibilityLabel={`${routine.name}, ${dayLabel(dayKey)}, ${showTime(routine.start)} às ${showTime(routine.end)}${
                  routine.tag ? `, ${routine.tag}` : ''
                }${status ? `, ${status} feitos` : ''}`}
                style={({ pressed }) => [
                  styles.block,
                  {
                    backgroundColor: lit
                      ? colors.accentSoft
                      : withAlpha(tone, now ? 0.3 : scheme === 'dark' ? 0.18 : 0.14),
                    borderColor: lit ? colors.accent : withAlpha(tone, now ? 0.9 : 0.5),
                    borderStyle: target?.armed && !lit ? 'dashed' : 'solid',
                    opacity: past && !lit ? 0.6 : 1,
                    transform: [{ scale: pressed ? 0.98 : 1 }],
                  },
                ]}
              >
                {short ? (
                  <Text variant="caption" numberOfLines={1}>
                    {routine.name} · {showTime(routine.start)}
                  </Text>
                ) : compact ? (
                  // A narrow column: one fact per line.
                  <>
                    <Text variant="caption" numberOfLines={1}>
                      {routine.name}
                    </Text>
                    <Text variant="caption" tone="secondary" numberOfLines={1} style={styles.small}>
                      {showTime(routine.start)}–{showTime(routine.end)}
                    </Text>
                    {height >= 64 && (routine.tag || status) ? (
                      <View style={styles.tagRow}>
                        {routine.tag ? <Tag label={routine.tag} tone={tone} /> : null}
                        {status ? (
                          <Text variant="caption" tone="secondary" style={styles.small}>
                            {status}
                          </Text>
                        ) : null}
                      </View>
                    ) : null}
                    {height >= 92 && isRoutine(routine)
                      ? renderBlockExtra?.(routine, dayKey)
                      : null}
                  </>
                ) : (
                  <>
                    <View style={styles.tagRow}>
                      <Text variant="headline" numberOfLines={1} style={styles.flex}>
                        {routine.name}
                      </Text>
                      {routine.tag ? <Tag label={routine.tag} tone={tone} /> : null}
                    </View>
                    <Text variant="caption" tone="secondary" numberOfLines={1}>
                      {showTime(routine.start)}–{showTime(routine.end)}
                      {status ? ` · ${status}` : ''}
                    </Text>
                    {height >= 60 && isRoutine(routine)
                      ? renderBlockExtra?.(routine, dayKey)
                      : null}
                  </>
                )}
              </Pressable>
            )}
          </DragBlock>
        );
      })}
      {today && nowMinutes >= hours.from * 60 && nowMinutes <= hours.to * 60 ? (
        <View
          pointerEvents="none"
          style={[styles.now, { top: y(nowMinutes), backgroundColor: colors.energy }]}
        >
          <View style={[styles.nowDot, { backgroundColor: colors.energy }]} />
        </View>
      ) : null}
      {on.length === 0 && !compact && !routinesOn(routines, dayKey).some((r) => r.allDay) ? (
        <Text variant="footnote" tone="tertiary" style={styles.rest}>
          Nada marcado neste dia.
        </Text>
      ) : null}
    </View>
  );
}

/**
 * A week block that can be dragged: hold it (or, with a mouse, just drag it) and it follows,
 * snapping to quarters of an hour, with the new time on top. Across days only when the days
 * are side by side.
 */
function DragBlock({
  top,
  height,
  hour,
  enabled,
  dayIndex,
  dayCount,
  entry,
  label,
  onDrop,
  children,
}: {
  top: number;
  height: number;
  /** Pixels per hour. */
  hour: number;
  enabled: boolean;
  /** Where the column is among the days side by side (-1: one day at a time). */
  dayIndex: number;
  dayCount: number;
  entry: RoutineToday;
  label: (start: string) => string;
  onDrop: (deltaMinutes: number, dayShift: number) => void;
  /** The block itself; `guard` keeps a tap from firing right after a drag. */
  children: (guard: (action: () => void) => () => void) => React.ReactNode;
}) {
  const { colors } = useTheme();
  const touch = Platform.OS !== 'web';
  const dx = useSharedValue(0);
  const dy = useSharedValue(0);
  const [width, setWidth] = useState(0);
  const [preview, setPreview] = useState<string | null>(null);
  // Where the press began (the drag counts from there, not from where it took off), and
  // when the last drag ended.
  const origin = useRef({ x: 0, y: 0 });
  const droppedAt = useRef(0);
  const guard = (action: () => void) => () => {
    if (Date.now() - droppedAt.current > 400) action();
  };
  const step = (hour / 60) * DRAG_STEP;
  // A column plus the gap between columns.
  const columnStep = width + 4 + spacing.xs;
  const shiftOf = (x: number) =>
    dayIndex < 0 || columnStep <= 0
      ? 0
      : Math.max(-dayIndex, Math.min(dayCount - 1 - dayIndex, Math.round(x / columnStep)));
  const pan = usePanGesture({
    enabled,
    runOnJS: true,
    // Touch: hold first, so scrolling and swiping between days still work.
    activateAfterLongPress: touch ? 300 : 0,
    minDistance: touch ? 0 : 6,
    onBegin: (e) => {
      origin.current = { x: e.absoluteX, y: e.absoluteY };
    },
    onActivate: () => {
      haptics.selection();
      setPreview(label(entry.start));
    },
    onUpdate: (e) => {
      const snapped = Math.round((e.absoluteY - origin.current.y) / step) * step;
      dy.set(snapped);
      dx.set(shiftOf(e.absoluteX - origin.current.x) * columnStep);
      const moved = shiftTimes(entry.start, entry.end, (snapped / hour) * 60);
      setPreview(label(moved.start));
    },
    onDeactivate: (e) => {
      const delta = (Math.round((e.absoluteY - origin.current.y) / step) * step * 60) / hour;
      const shift = shiftOf(e.absoluteX - origin.current.x);
      dx.set(0);
      dy.set(0);
      setPreview(null);
      droppedAt.current = Date.now();
      if (Math.round(delta) !== 0 || shift !== 0) {
        haptics.selection();
        onDrop(delta, shift);
      }
    },
  });
  const moving = useAnimatedStyle(() => ({
    transform: [{ translateX: dx.get() }, { translateY: dy.get() }],
  }));
  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={[styles.blockBox, { top, height }, moving, preview !== null && styles.lifted]}
      >
        {children(guard)}
        {preview !== null ? (
          <View
            pointerEvents="none"
            style={[styles.dragTime, { backgroundColor: colors.textPrimary }]}
          >
            <Text variant="caption" style={{ color: colors.surfaceRaised }}>
              {preview}
            </Text>
          </View>
        ) : null}
      </Animated.View>
    </GestureDetector>
  );
}

function Tag({ label, tone }: { label: string; tone: string }) {
  return (
    <View style={[styles.tag, { backgroundColor: withAlpha(tone, 0.3) }]}>
      <Text variant="caption" numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.md },
  nav: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  range: { flex: 1, textAlign: 'center' },
  headRow: { flexDirection: 'row', gap: spacing.xs, marginBottom: spacing.sm },
  colHead: { flex: 1, alignItems: 'center', paddingVertical: spacing.xs, borderRadius: radius.md },
  gridRow: { flexDirection: 'row', gap: spacing.xs, paddingTop: spacing.sm },
  carousel: { gap: spacing.md },
  strip: { flexDirection: 'row', gap: spacing.xs },
  stripDay: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.md,
    borderWidth: 1.5,
  },
  dots: { flexDirection: 'row', gap: 2, height: 4, marginTop: 3 },
  dot: { width: 4, height: 4, borderRadius: 2 },
  page: { flexDirection: 'row', gap: spacing.xs, paddingTop: spacing.sm },
  rail: { width: RAIL },
  hourLabel: { position: 'absolute', left: 0, fontVariant: ['tabular-nums'] },
  column: { flex: 1, borderRadius: radius.md },
  line: { position: 'absolute', left: 0, right: 0, height: StyleSheet.hairlineWidth },
  blockBox: { position: 'absolute', left: 2, right: 2 },
  lifted: { zIndex: 20, elevation: 20 },
  dragTime: {
    position: 'absolute',
    top: -24,
    left: 0,
    borderRadius: radius.sm,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  block: {
    flex: 1,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 6,
    paddingVertical: 4,
    overflow: 'hidden',
    gap: 1,
  },
  flex: { flex: 1 },
  small: { fontSize: 11 },
  allDay: { gap: 2 },
  allDayChip: { borderRadius: radius.sm, paddingHorizontal: 6, paddingVertical: 2 },
  tagRow: { flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap' },
  tag: {
    alignSelf: 'flex-start',
    borderRadius: radius.sm,
    paddingHorizontal: 6,
    maxWidth: '100%',
  },
  now: { position: 'absolute', left: 0, right: 0, height: 2 },
  nowDot: { position: 'absolute', left: -4, top: -3, width: 8, height: 8, borderRadius: 4 },
  rest: { position: 'absolute', top: spacing.xl, left: spacing.md, right: spacing.md },
});
