import {
  accentChoices,
  appColors,
  dock,
  highContrastColors,
  highlightColors,
  listColorNames,
  listColors,
  oceanDepths,
  specular,
} from '../tokens';
import { contrastRatio } from '../utils/contrast';

const AA_TEXT = 4.5;
const AA_GRAPHICS = 3;

/** The app has one look (Fase 6): every text pair is checked here. */
describe('the one look (WCAG AA)', () => {
  const c = appColors;
  const text = [
    'textPrimary',
    'textSecondary',
    'textTertiary',
    'accent',
    'priority',
    'success',
    'warning',
    'error',
    'info',
  ] as const;

  it.each(text)('%s is readable on every surface', (token) => {
    for (const background of [c.surfaceRaised, c.surfaceBase, c.surfaceTop]) {
      expect(contrastRatio(c[token], background)).toBeGreaterThanOrEqual(AA_TEXT);
    }
  });

  it('text on the navigation chrome is readable along the whole gradient', () => {
    for (const background of [c.deepTop, c.deepBottom]) {
      for (const token of ['onDeep', 'onDeepSecondary', 'deepAccent'] as const) {
        expect(contrastRatio(c[token], background)).toBeGreaterThanOrEqual(AA_TEXT);
      }
    }
    expect(contrastRatio(c.onDeepAccent, c.deepAccent)).toBeGreaterThanOrEqual(AA_TEXT);
  });

  it('text on the orange action and on the accent is readable', () => {
    expect(contrastRatio(c.onEnergy, c.energy)).toBeGreaterThanOrEqual(AA_TEXT);
    expect(contrastRatio(c.onEnergy, c.energyPressed)).toBeGreaterThanOrEqual(AA_TEXT);
    expect(contrastRatio(c.onAccent, c.accent)).toBeGreaterThanOrEqual(AA_TEXT);
  });

  it('text on what is selected is readable', () => {
    expect(contrastRatio(c.onSelected, c.selected)).toBeGreaterThanOrEqual(AA_TEXT);
    expect(contrastRatio(c.deepAccent, c.selected)).toBeGreaterThanOrEqual(AA_TEXT);
  });

  it.each(accentChoices)('the %s highlight carries readable text and stands out', (choice) => {
    const h = highlightColors[choice];
    expect(contrastRatio(h.onEnergy, h.energy)).toBeGreaterThanOrEqual(AA_TEXT);
    expect(contrastRatio(h.onEnergy, h.energyPressed)).toBeGreaterThanOrEqual(AA_TEXT);
    // As a shape (the active tab's circle, the active item's bar) on the cards.
    expect(contrastRatio(h.energy, c.surfaceRaised)).toBeGreaterThanOrEqual(AA_GRAPHICS);
    // The marks for today and now are also text: readable on cards, panel and the selected piece.
    for (const background of [c.surfaceRaised, c.surfaceBase, c.selected, c.deepTop]) {
      expect(contrastRatio(h.deepAccent, background)).toBeGreaterThanOrEqual(AA_TEXT);
    }
    expect(contrastRatio(h.onDeepAccent, h.deepAccent)).toBeGreaterThanOrEqual(AA_TEXT);
  });

  it('icons and names on the grey bottom bar are readable', () => {
    expect(contrastRatio(dock.icon, dock.fill)).toBeGreaterThanOrEqual(AA_GRAPHICS);
    expect(contrastRatio(dock.label, dock.fill)).toBeGreaterThanOrEqual(AA_TEXT);
  });

  it.each(listColorNames)('list color %s is visible as a graphic', (name) => {
    expect(contrastRatio(listColors[name].dark, c.surfaceRaised)).toBeGreaterThanOrEqual(
      AA_GRAPHICS,
    );
  });
});

describe('high contrast (WCAG AAA for text)', () => {
  const c = { ...appColors, ...highContrastColors };
  it.each(['textPrimary', 'textSecondary', 'textTertiary'] as const)(
    '%s reaches 7:1 on surfaces',
    (token) => {
      for (const background of [c.surfaceRaised, c.surfaceBase]) {
        expect(contrastRatio(c[token], background)).toBeGreaterThanOrEqual(7);
      }
    },
  );
});

describe('welcome dive', () => {
  it('keeps white text readable at the top of every depth', () => {
    for (const depth of oceanDepths) {
      expect(contrastRatio(specular, depth.top)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
