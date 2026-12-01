import { View } from 'react-native';
import Svg, {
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

/** The koi's shapes, in a 100 × 100 box (docs/design/brand/koi-paths.json). */
const KOI = {
  tailFlow:
    'M57.2 27 C55.6 19.5 58 12.5 64 8 C67.5 5.5 71.5 4.6 75.5 5.2 C70.5 8.6 66.4 13.8 63.6 20 C62.6 22.4 61.8 25 61.4 27.4 Z',
  tailInner: 'M58.6 26.6 C58 20.5 60.6 14.6 65.4 10.6 C63.6 15.4 62.4 20.6 61.6 26.8 Z',
  body: 'M50 79 C43.4 79 40.8 72.6 41.2 64.6 C41.6 56.6 44.6 49.4 48.4 42.4 C51.6 36.6 55 31.6 57.4 26.2 L61.6 27 C60.4 32.6 59.6 38.6 59.6 44.6 C59.6 51.4 61.2 57.6 60.4 65 C59.6 73 56.4 79 50 79 Z',
  finLeft: 'M43.4 59.4 C37.6 58.4 33.6 61.6 32 67.2 C36.4 65.2 40 64 44 63.8 Z',
  finRight: 'M58.4 59.4 C64.2 58.4 68.2 61.6 69.8 67.2 C65.4 65.2 61.8 64 57.8 63.8 Z',
  dorsal: 'M51.6 45 C52.4 51 52 57 50.8 63',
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
          <LinearGradient id={`${id}-body`} x1="0.3" y1="1" x2="0.7" y2="0">
            <Stop offset="0" stopColor={b.koiDeep} />
            <Stop offset="0.5" stopColor={b.koiMid} />
            <Stop offset="1" stopColor={b.koiLight} />
          </LinearGradient>
          <LinearGradient id={`${id}-tail`} x1="0" y1="1" x2="1" y2="0">
            <Stop offset="0" stopColor={b.tail} stopOpacity={0.95} />
            <Stop offset="1" stopColor={b.tailFade} stopOpacity={0.25} />
          </LinearGradient>
          <LinearGradient id={`${id}-fin`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={b.tail} />
            <Stop offset="1" stopColor={b.finFade} stopOpacity={0.8} />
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
        <Ellipse
          cx={54.5}
          cy={58}
          rx={13}
          ry={25}
          rotation={14}
          origin="54.5, 58"
          fill={u('shadow')}
        />
        <Path d={KOI.tailFlow} fill={u('tail')} />
        <Path d={KOI.tailInner} fill={b.tail} opacity={0.75} />
        <Path d={KOI.finLeft} fill={u('fin')} />
        <Path d={KOI.finRight} fill={u('fin')} />
        <Path d={KOI.body} fill={u('body')} />
        <Path
          d={KOI.dorsal}
          stroke={b.dorsal}
          strokeOpacity={0.5}
          strokeWidth={1.1}
          fill="none"
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}
