import { ChevronRight, Plus } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { Glyph, Text, listColors, radius, spacing, useTheme, withAlpha } from '@/design-system';

import type { TaskList } from '../domain/types';

const CARD_HEIGHT = 148;

type ListCardProps = { list: TaskList; onPress: () => void; onLongPress?: () => void };

/**
 * A list as a graphite tile, like the shortcuts on the profile: the list's color lives only in
 * the icon bubble and a thin stripe on the left, and the number of open tasks is the biggest
 * thing on it.
 */
export function ListCard({ list, onPress, onLongPress }: ListCardProps) {
  const { colors, scheme } = useTheme();
  const tone = list.color ? listColors[list.color][scheme] : colors.accent;
  const pending =
    list.pendingCount === 0
      ? 'Tudo em dia'
      : `${list.pendingCount} ${list.pendingCount === 1 ? 'pendente' : 'pendentes'}`;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityLabel={`${list.name}, ${pending}`}
      accessibilityActions={onLongPress ? [{ name: 'longpress', label: 'Mais opções' }] : []}
      onAccessibilityAction={onLongPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: pressed ? colors.surfacePressed : colors.surfaceRaised,
          borderColor: colors.glassBorder,
          transform: [{ scale: pressed ? 0.97 : 1 }],
        },
      ]}
    >
      <View style={[styles.stripe, { backgroundColor: tone }]} />
      <View style={styles.top}>
        <View style={[styles.badge, { backgroundColor: withAlpha(tone, 0.2) }]}>
          {list.emoji ? (
            <Glyph name={list.emoji} size={24} color={tone} />
          ) : (
            <View style={[styles.dot, { backgroundColor: tone }]} />
          )}
        </View>
        {list.pendingCount > 0 ? (
          <Text variant="title1">{list.pendingCount}</Text>
        ) : (
          <Text variant="title2" tone="secondary">
            ✓
          </Text>
        )}
      </View>
      <View>
        <Text variant="headline" numberOfLines={1}>
          {list.name}
        </Text>
        <Text variant="footnote" tone="secondary">
          {pending}
        </Text>
      </View>
    </Pressable>
  );
}

/** A list as a compact row, for the "Lista" view. */
export function ListRow({
  list,
  onPress,
  onLongPress,
  separator,
}: ListCardProps & { separator?: boolean }) {
  const { colors, scheme } = useTheme();
  const tone = list.color ? listColors[list.color][scheme] : colors.accent;
  const pending =
    list.pendingCount === 0
      ? 'Tudo em dia'
      : `${list.pendingCount} ${list.pendingCount === 1 ? 'pendente' : 'pendentes'}`;
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityLabel={`${list.name}, ${pending}`}
      accessibilityActions={onLongPress ? [{ name: 'longpress', label: 'Mais opções' }] : []}
      onAccessibilityAction={onLongPress}
      style={({ pressed }) => [
        styles.row,
        separator && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.separator },
        pressed && { backgroundColor: colors.surfacePressed },
      ]}
    >
      <View style={[styles.rowIcon, { backgroundColor: withAlpha(tone, 0.24) }]}>
        {list.emoji ? (
          <Glyph name={list.emoji} size={19} color={tone} />
        ) : (
          <View style={[styles.dot, { backgroundColor: tone }]} />
        )}
      </View>
      <View style={styles.flex}>
        <Text variant="headline" numberOfLines={1}>
          {list.name}
        </Text>
        <Text variant="footnote" tone="secondary">
          Lista · {pending}
        </Text>
      </View>
      <ChevronRight size={18} color={colors.textTertiary} />
    </Pressable>
  );
}

/** The last tile of the grid: create a list or a folder. */
export function NewListCard({
  onPress,
  label = 'Nova lista',
}: {
  onPress: () => void;
  label?: string;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.card,
        styles.newCard,
        {
          borderColor: colors.border,
          backgroundColor: pressed ? colors.surfacePressed : 'transparent',
        },
      ]}
    >
      <View style={[styles.badge, { backgroundColor: colors.surfacePressed }]}>
        <Plus size={24} color={colors.textPrimary} strokeWidth={2.2} />
      </View>
      <Text variant="headline">{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    height: CARD_HEIGHT,
    borderRadius: radius.xl,
    padding: spacing.lg,
    justifyContent: 'space-between',
    overflow: 'hidden',
    borderWidth: 1,
  },
  /** An empty slot waiting to be filled: dashed, with nothing behind it. */
  newCard: { borderStyle: 'dashed' },
  /** The list's color, as a thin edge on the left. */
  stripe: { position: 'absolute', top: 0, bottom: 0, left: 0, width: 4 },
  badge: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: { width: 16, height: 16, borderRadius: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: { flex: 1 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
});
