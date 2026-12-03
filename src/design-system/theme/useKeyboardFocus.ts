import { useRef, useState } from 'react';
import { Platform } from 'react-native';

type FocusEventLike = { target?: unknown };

/**
 * Web: whether the person is moving around with the keyboard. The browser also marks focus as
 * "visible" when a page or a sheet moves focus by itself on opening (nobody has touched
 * anything yet), which drew a ring around the first button of the welcome. Rings, ours and the
 * browser's, show only once a key like Tab has been used, and hide again on the next tap.
 */
let usingKeyboard = false;
let listening = false;

const NAVIGATION_KEYS = new Set([
  'Tab',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
]);

function listenForKeyboard() {
  if (listening || Platform.OS !== 'web' || typeof document === 'undefined') return;
  listening = true;
  const root = document.documentElement;
  const style = document.createElement('style');
  style.textContent = 'html:not([data-keyboard]) :focus { outline: none; }';
  document.head.appendChild(style);
  document.addEventListener(
    'keydown',
    (event) => {
      if (!NAVIGATION_KEYS.has(event.key)) return;
      usingKeyboard = true;
      root.setAttribute('data-keyboard', '');
    },
    true,
  );
  document.addEventListener(
    'pointerdown',
    () => {
      usingKeyboard = false;
      root.removeAttribute('data-keyboard');
    },
    true,
  );
}

function isFocusVisible(event: FocusEventLike | undefined): boolean {
  if (!usingKeyboard) return false;
  const target = event?.target as { matches?: (selector: string) => boolean } | undefined;
  return target?.matches?.(':focus-visible') ?? false;
}

/**
 * Tracks focus that came from the keyboard only, so focus rings show for Tab navigation
 * but not after a tap or mouse click, nor when a screen moves focus by itself.
 */
export function useKeyboardFocus() {
  listenForKeyboard();
  const [focused, setFocused] = useState(false);
  const pointerDown = useRef(false);

  return {
    focused,
    handlers: {
      onPressIn: () => {
        pointerDown.current = true;
      },
      onPressOut: () => {
        pointerDown.current = false;
      },
      onFocus: (event?: FocusEventLike) => {
        if (Platform.OS === 'web') setFocused(isFocusVisible(event));
        else if (!pointerDown.current) setFocused(true);
      },
      onBlur: () => setFocused(false),
    },
  };
}
