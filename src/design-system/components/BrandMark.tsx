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
