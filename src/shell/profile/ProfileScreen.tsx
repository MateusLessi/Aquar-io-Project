import { useRouter } from 'expo-router';
import { ChartColumn, ChevronRight, Settings, Palette, type LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  IconButton,
  ListItem,
  Screen,
  Surface,
  Text,
  radius,
  spacing,
  useTheme,
} from '@/design-system';
import { ProfileHeader } from './ProfileHeader';
import { ProfileShowcase } from './Showcase';

/** The person: profile, the way to statistics and Personalizar, and Ajustes (also the gear on top). */
export function ProfileScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const settings = () => router.push('/profile/settings');

  return (
    <Screen
      title="Perfil"
      actions={<IconButton icon={Settings} label="Ajustes" onPress={settings} />}
    >
      <ProfileHeader />

      <View style={styles.tiles}>
        <Tile
          icon={ChartColumn}
          title="Estatísticas"
          subtitle="Sua semana e seu mês"
          onPress={() => router.push('/stats')}
        />
        <Tile
          icon={Palette}
          title="Personalizar"
          subtitle="Tema, cores e o seu jeito"
          onPress={() => router.push('/personalize')}
        />
      </View>

      <ProfileShowcase />

      <Surface>
        <ListItem
          leading={<Settings size={22} color={colors.textSecondary} />}
          title="Ajustes"
          subtitle="Aparência, calendário, sons, lembretes, conta e dados"
          onPress={settings}
          trailing={<ChevronRight size={20} color={colors.textTertiary} />}
        />
      </Surface>

      {__DEV__ ? (
        <Section title="Desenvolvimento">
          <Surface>
            <ListItem
              title="Catálogo de componentes"
              onPress={() => router.push('/dev/design-system')}
              trailing={<ChevronRight size={20} color={colors.textTertiary} />}
            />
            <ListItem
              separator
              title="Prévia dos Hábitos"
              onPress={() => router.push('/dev/habits')}
              trailing={<ChevronRight size={20} color={colors.textTertiary} />}
            />
            <ListItem
              separator
              title="Prévia das Rotinas"
              onPress={() => router.push('/dev/routines')}
              trailing={<ChevronRight size={20} color={colors.textTertiary} />}
            />
            <ListItem
              separator
              title="Prévia do Modo Maré"
              onPress={() => router.push('/dev/ambient?rotation=90')}
              trailing={<ChevronRight size={20} color={colors.textTertiary} />}
            />
          </Surface>
        </Section>
      ) : null}
    </Screen>
  );
}

/** A big shortcut: a plain card with its icon in a small well (Fase 6: no tints). */
function Tile({
  icon: Icon,
  title,
  subtitle,
  onPress,
}: {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}: ${subtitle}`}
      style={({ pressed }) => [
        styles.tile,
        {
          backgroundColor: pressed ? colors.surfacePressed : colors.surfaceRaised,
          borderColor: colors.glassBorder,
          transform: [{ scale: pressed ? 0.97 : 1 }],
        },
      ]}
    >
      <View style={[styles.well, { backgroundColor: colors.surfacePressed }]}>
        <Icon size={22} strokeWidth={1.9} color={colors.textPrimary} />
      </View>
      <View>
        <Text variant="headline">{title}</Text>
        <Text variant="footnote" tone="secondary">
          {subtitle}
        </Text>
      </View>
    </Pressable>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text variant="overline" tone="tertiary" style={styles.sectionTitle}>
        {title}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', gap: spacing.md },
  tile: {
    flex: 1,
    minHeight: 112,
    borderRadius: radius.xl,
    padding: spacing.lg,
    justifyContent: 'space-between',
    gap: spacing.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  well: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: { gap: spacing.sm },
  sectionTitle: { marginLeft: spacing.xs },
  note: { marginLeft: spacing.xs },
});
