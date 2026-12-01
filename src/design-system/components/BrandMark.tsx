import { Image, View } from 'react-native';

const logo = require('../assets/brand/logo.png');
const koi = require('../assets/brand/koi.png');

/**
 * The Aquar.io mark (Fase 6, etapa 13): the owner's illustrated logo, the koi with its ✓ tail in a
 * glass pond with lily pads, seaweed and coral (`tile`), or the koi alone. The originals live in
 * docs/design/brand (logo.png, koi.png). Decorative: the name beside it says what it is.
 */
export function BrandMark({ size = 44, tile = true }: { size?: number; tile?: boolean }) {
  return (
    <View
      style={{ width: size, height: size }}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
    >
      <Image
        source={tile ? logo : koi}
        style={{ width: size, height: size }}
        resizeMode="contain"
        accessibilityIgnoresInvertColors
      />
    </View>
  );
}

const lockup = require('../assets/brand/lockup-light.png');
/** The lockup's width over its height (675 × 240). */
const LOCKUP_RATIO = 675 / 240;

/**
 * The full signature (Fase 6, etapa 13): the logo with "Aquar.io" beside it, the owner's lockup
 * with ivory letters for the deep water (the dark-letter original is docs/design/brand/lockup.png).
 * Read as one image named "Aquar.io"; `header` when it titles the screen.
 */
export function BrandLockup({
  height = 44,
  header = false,
}: {
  height?: number;
  header?: boolean;
}) {
  return (
    <Image
      source={lockup}
      style={{ width: height * LOCKUP_RATIO, height }}
      resizeMode="contain"
      accessible
      accessibilityRole={header ? 'header' : 'image'}
      accessibilityLabel="Aquar.io"
      accessibilityIgnoresInvertColors
    />
  );
}
