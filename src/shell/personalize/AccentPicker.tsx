import { Check } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  Text,
  haptics,
  highlightColors,
  radius,
  spacing,
  useTheme,
  type AccentChoice,
} from '@/design-system';

const options: { id: AccentChoice; name: string; detail: string }[] = [
  { id: 'koi', name: 'Laranja do koi', detail: 'A cor da logo' },
  { id: 'agua', name: 'Verde-água', detail: 'A cor das criaturas' },
];

/**
 * The highlight color (Fase 6): the main button, the active tab's circle and the bar on the
 * active item. Two choices, side by side, each showing its color.
 */
export function AccentPicker() {
  const { colors, accentChoice, setAccentChoice } = useTheme();
  return (
    <View accessibilityRole="radiogroup" style={styles.row}>
      {options.map((option) => {
        const selected = option.id === accentChoice;
        const tone = highlightColors[option.id];
        return (
          <Pressable
            key={option.id}
            accessibilityRole="radio"
            accessibilityLabel={option.name}
            accessibilityState={{ checked: selected }}
            aria-checked={selected}
            onPress={() => {
              if (selected) return;
              haptics.selection();
              setAccentChoice(option.id);
            }}
            style={({ pressed }) => [
              styles.option,
              {
                backgroundColor: pressed ? colors.surfacePressed : colors.surfaceRaised,
                borderColor: selected ? tone.energy : colors.glassBorder,
              },
            ]}
          >
            <View style={[styles.swatch, { backgroundColor: tone.energy }]}>
              {selected ? <Check size={18} strokeWidth={3} color={tone.onEnergy} /> : null}
            </View>
            <View style={styles.text}>
              <Text variant="bodyStrong" numberOfLines={1}>
                {option.name}
              </Text>
              <Text variant="footnote" tone="secondary" numberOfLines={1}>
                {option.detail}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  option: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1.5,
  },
  swatch: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, minWidth: 0 },
});
