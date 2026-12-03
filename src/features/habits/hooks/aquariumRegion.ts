import type { ImageSourcePropType } from 'react-native';

import { useSetting } from '@/core/settings/useSetting';
import { isZoneId, useTheme, type ZoneId } from '@/design-system';

/** Personalizar → Seu lago: the region shown as the pond's scene ('' = the latest reached). */
export const AQUARIUM_REGION_SETTING = 'aquarium.region';

/**
 * The scene of each region (Fase 6, etapa 12): painted water, plants and the region's ornament,
 * with the middle left clear for the creatures. Light and bubbles are drawn over it in code.
 * Trying another art is replacing the file. The Lagoa is still drawn in code.
 */
export const regionScenes: Partial<Record<ZoneId, ImageSourcePropType>> = {
  reef: require('../assets/regions/reef.webp'),
  kelp: require('../assets/regions/kelp.webp'),
  open: require('../assets/regions/open.webp'),
  bio: require('../assets/regions/bio.webp'),
  mariana: require('../assets/regions/mariana.webp'),
};

/**
 * The small pictures of the regions (Personalizar, the map, the new-region banner). The Lagoa's
 * is a still of its drawing in code, so it no longer shows as a flat block of color.
 */
export const regionPreviews: Record<ZoneId, ImageSourcePropType> = {
  lagoa: require('../assets/regions/lagoa-preview.webp'),
  ...(regionScenes as Record<Exclude<ZoneId, 'lagoa'>, ImageSourcePropType>),
};

/**
 * The region the pond shows: the one chosen in Personalizar, or the latest reached (the theme's
 * zone, kept by the app shell from the points). Returns the setter too.
 */
export function useAquariumRegion() {
  const { zone } = useTheme();
  const [chosen, set] = useSetting<string>(AQUARIUM_REGION_SETTING, '');
  const region: ZoneId = isZoneId(chosen) ? chosen : zone;
  return [region, set, isZoneId(chosen)] as const;
}

/** The ornaments (Fase 6, etapa 12b): one per region, earned with it. */
export type OrnamentId = 'lily' | 'coral' | 'kelp' | 'anchor' | 'lantern' | 'chest';

export const ornaments: readonly { id: OrnamentId; name: string; region: ZoneId }[] = [
  { id: 'lily', name: 'Vitória-régia', region: 'lagoa' },
  { id: 'coral', name: 'Coral', region: 'reef' },
  { id: 'kelp', name: 'Kelp dourado', region: 'kelp' },
  { id: 'anchor', name: 'Âncora', region: 'open' },
  { id: 'lantern', name: 'Lanterna que brilha', region: 'bio' },
  { id: 'chest', name: 'Baú do fundo', region: 'mariana' },
];

/** Personalizar → Enfeites: the ones turned on, as a comma-separated list. */
export const ORNAMENTS_SETTING = 'aquarium.ornaments';

const isOrnamentId = (value: string): value is OrnamentId => ornaments.some((x) => x.id === value);

/** The ornaments turned on, in the catalog's order, and a switch for one. */
export function usePondOrnaments() {
  const [stored, set] = useSetting<string>(ORNAMENTS_SETTING, '');
  const on = new Set(stored.split(',').filter(isOrnamentId));
  const ids = ornaments.map((x) => x.id).filter((id) => on.has(id));
  const toggle = (id: OrnamentId, next: boolean) => {
    const after = new Set(on);
    if (next) after.add(id);
    else after.delete(id);
    return set(
      ornaments
        .map((x) => x.id)
        .filter((x) => after.has(x))
        .join(','),
    );
  };
  return [ids, toggle] as const;
}
