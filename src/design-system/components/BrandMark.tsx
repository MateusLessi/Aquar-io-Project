import { View } from 'react-native';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

import { useSvgId } from '../theme/useSvgId';
import { brand as b } from '../tokens/brand';

/** The koi's shapes, in a 100 × 100 box (docs/design/brand/koi-paths.json): its tail is a ✓. */
const KOI = {
  tail: 'M53.4 55 C49.4 62 45 68.4 40 70 C33.6 72 26 63.6 19.2 55.2 C27.6 58.6 34.2 62.4 39.6 62.2 C43.8 62 46.8 58.6 49.4 54.4 Z',
  body: 'M74.6 25.4 C79.8 25.2 82.2 30.4 80 35.8 C77 43.6 66.6 51.8 56.6 58 C53.4 60 50.2 60 50.2 56.8 C50.8 51.4 57.8 43.6 63.8 35.6 C67.6 30.2 70.2 25.6 74.6 25.4 Z',
  finTop: 'M62.6 40.2 C57.6 36.6 53.2 38.4 51 42 C55.2 42 59.2 42.4 62.8 43.6 Z',
  finBottom: 'M71.4 44.6 C73.8 49.4 73 53.6 69.8 55.8 C69.6 51.8 68.6 48.6 67.2 46.4 Z',
} as const;

/**
 * The Aquar.io mark (Fase 6, etapa 13): the orange koi seen from above, on the midnight-green
 * water with glass edges (`tile`), or the koi alone. The same drawing as the app icon.
 * Decorative: the name beside it says what it is.
 */
export function BrandMark({ size = 44, tile = true }: { size?: number; tile?: boolean }) {
  const id = useSvgId('brand');
  const u = (name: string) => `url(#${id}-${name})`;
  return (
    <View
      style={{ width: size, height: size }}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
    >
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id={`${id}-water`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={b.waterLight} />
            <Stop offset="0.55" stopColor={b.water} />
            <Stop offset="1" stopColor={b.waterDeep} />
          </LinearGradient>
          <LinearGradient id={`${id}-wave`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={b.wave} stopOpacity={0.65} />
            <Stop offset="1" stopColor={b.wave} stopOpacity={0.2} />
          </LinearGradient>
          <LinearGradient id={`${id}-wave2`} x1="1" y1="1" x2="0" y2="0">
            <Stop offset="0" stopColor={b.waveLight} stopOpacity={0.7} />
            <Stop offset="1" stopColor={b.waveLight} stopOpacity={0.12} />
          </LinearGradient>
          <LinearGradient id={`${id}-gloss`} x1="0" y1="0" x2="0.6" y2="0.6">
            <Stop offset="0" stopColor={b.gloss} stopOpacity={0.3} />
            <Stop offset="1" stopColor={b.gloss} stopOpacity={0} />
          </LinearGradient>
          <LinearGradient id={`${id}-body`} x1="0.9" y1="0.1" x2="0.1" y2="0.9">
            <Stop offset="0" stopColor={b.koiDeep} />
            <Stop offset="0.55" stopColor={b.koiMid} />
            <Stop offset="1" stopColor={b.koiLight} />
          </LinearGradient>
          <LinearGradient id={`${id}-tail`} x1="1" y1="0" x2="0" y2="0.6">
            <Stop offset="0" stopColor={b.tail} />
            <Stop offset="0.55" stopColor={b.tailGold} />
            <Stop offset="1" stopColor={b.tailFade} stopOpacity={0.35} />
          </LinearGradient>
          <LinearGradient id={`${id}-fin`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={b.finFade} stopOpacity={0.95} />
            <Stop offset="1" stopColor={b.tailFade} stopOpacity={0.55} />
          </LinearGradient>
          <RadialGradient id={`${id}-shadow`} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={b.shade} stopOpacity={0.55} />
            <Stop offset="1" stopColor={b.shade} stopOpacity={0} />
          </RadialGradient>
          <ClipPath id={`${id}-clip`}>
            <Rect width={100} height={100} rx={22.5} />
          </ClipPath>
        </Defs>
        {tile ? (
          <>
            <G clipPath={u('clip')}>
              <Rect width={100} height={100} fill={u('water')} />
              <Path d="M-5 -5 L64 -5 C52 6 44 20 32 28 C20 36 8 36 -5 50 Z" fill={u('wave')} />
              <Path
                d="M-5 -5 L40 -5 C30 4 22 12 12 16 C5 19 -1 23 -5 28 Z"
                fill={b.foam}
                opacity={0.18}
              />
              <Path
                d="M105 46 C92 56 86 70 74 79 C62 88 46 91 34 105 L105 105 Z"
                fill={u('wave2')}
              />
              <Path
                d="M105 70 C96 78 90 88 80 94 C74 98 68 101 64 105 L105 105 Z"
                fill={b.foam}
                opacity={0.18}
              />
              <Path d="M-5 -5 L46 -5 C34 6 22 10 10 16 C4 19 -2 24 -5 30 Z" fill={u('gloss')} />
            </G>
            <Rect
              x={1.2}
              y={1.2}
              width={97.6}
              height={97.6}
              rx={21.5}
              fill="none"
              stroke={b.rimLight}
              strokeOpacity={0.4}
              strokeWidth={1.6}
            />
            <Rect
              x={3.6}
              y={3.6}
              width={92.8}
              height={92.8}
              rx={19.4}
              fill="none"
              stroke={b.rimDeep}
              strokeOpacity={0.45}
              strokeWidth={1.2}
            />
          </>
        ) : null}
        <Ellipse cx={60} cy={50} rx={10} ry={27} rotation={48} origin="60, 50" fill={u('shadow')} />
        <Path d={KOI.tail} fill={u('tail')} />
        <Path d={KOI.finTop} fill={u('fin')} />
        <Path d={KOI.finBottom} fill={u('fin')} />
        <Path d={KOI.body} fill={u('body')} />
        <Circle cx={73.6} cy={28.4} r={0.9} fill={b.eye} />
        <Circle cx={78.4} cy={31.8} r={0.9} fill={b.eye} />
      </Svg>
    </View>
  );
}
