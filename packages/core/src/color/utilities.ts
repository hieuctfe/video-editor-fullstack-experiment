/**
 * Color conversion and manipulation utilities
 */

import type { HexColor, RGBAColor } from '../schema/types';

/**
 * Convert hex color to RGBA
 * @param hex Hex color string (#RRGGBB or #RRGGBBAA)
 * @returns RGBA color object
 */
export function hexToRGBA(hex: HexColor): RGBAColor {
  // Remove # if present
  const cleanHex = hex.replace('#', '');

  // Parse RGB values
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);

  // Parse alpha if present, otherwise default to 1
  let a = 1;
  if (cleanHex.length === 8) {
    a = parseInt(cleanHex.substring(6, 8), 16) / 255;
  }

  return { r, g, b, a };
}

/**
 * Convert RGBA color to hex
 * @param color RGBA color object
 * @param includeAlpha Whether to include alpha channel in output
 * @returns Hex color string
 */
export function rgbaToHex(color: RGBAColor, includeAlpha = false): HexColor {
  const r = Math.round(color.r).toString(16).padStart(2, '0');
  const g = Math.round(color.g).toString(16).padStart(2, '0');
  const b = Math.round(color.b).toString(16).padStart(2, '0');

  if (includeAlpha) {
    const a = Math.round(color.a * 255)
      .toString(16)
      .padStart(2, '0');
    return `#${r}${g}${b}${a}`;
  }

  return `#${r}${g}${b}`;
}

/**
 * Convert RGBA to HSL
 * @param color RGBA color object
 * @returns HSL values {h: 0-360, s: 0-100, l: 0-100}
 */
export function rgbaToHSL(color: RGBAColor): { h: number; s: number; l: number } {
  const r = color.r / 255;
  const g = color.g / 255;
  const b = color.b / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / delta + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / delta + 2) / 6;
        break;
      case b:
        h = ((r - g) / delta + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

/**
 * Convert HSL to RGBA
 * @param h Hue (0-360)
 * @param s Saturation (0-100)
 * @param l Lightness (0-100)
 * @param a Alpha (0-1)
 * @returns RGBA color object
 */
export function hslToRGBA(h: number, s: number, l: number, a = 1): RGBAColor {
  h = h / 360;
  s = s / 100;
  l = l / 100;

  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;

    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
    a,
  };
}

/**
 * Adjust color brightness
 * @param color RGBA color
 * @param amount Amount to adjust (-1 to 1, negative darkens, positive brightens)
 * @returns Adjusted color
 */
export function adjustBrightness(color: RGBAColor, amount: number): RGBAColor {
  const hsl = rgbaToHSL(color);
  hsl.l = Math.max(0, Math.min(100, hsl.l + amount * 100));
  return hslToRGBA(hsl.h, hsl.s, hsl.l, color.a);
}

/**
 * Adjust color saturation
 * @param color RGBA color
 * @param amount Amount to adjust (-1 to 1)
 * @returns Adjusted color
 */
export function adjustSaturation(color: RGBAColor, amount: number): RGBAColor {
  const hsl = rgbaToHSL(color);
  hsl.s = Math.max(0, Math.min(100, hsl.s + amount * 100));
  return hslToRGBA(hsl.h, hsl.s, hsl.l, color.a);
}

/**
 * Adjust color hue
 * @param color RGBA color
 * @param degrees Degrees to rotate hue (0-360)
 * @returns Adjusted color
 */
export function adjustHue(color: RGBAColor, degrees: number): RGBAColor {
  const hsl = rgbaToHSL(color);
  hsl.h = (hsl.h + degrees) % 360;
  if (hsl.h < 0) hsl.h += 360;
  return hslToRGBA(hsl.h, hsl.s, hsl.l, color.a);
}

/**
 * Create color with adjusted alpha
 * @param color RGBA color
 * @param alpha New alpha value (0-1)
 * @returns Color with new alpha
 */
export function withAlpha(color: RGBAColor, alpha: number): RGBAColor {
  return { ...color, a: Math.max(0, Math.min(1, alpha)) };
}

/**
 * Mix two colors
 * @param a First color
 * @param b Second color
 * @param ratio Mix ratio (0 = all a, 1 = all b)
 * @returns Mixed color
 */
export function mixColors(a: RGBAColor, b: RGBAColor, ratio: number): RGBAColor {
  return {
    r: Math.round(a.r + (b.r - a.r) * ratio),
    g: Math.round(a.g + (b.g - a.g) * ratio),
    b: Math.round(a.b + (b.b - a.b) * ratio),
    a: a.a + (b.a - a.a) * ratio,
  };
}

/**
 * Get luminance of a color (perceived brightness)
 * @param color RGBA color
 * @returns Luminance value (0-1)
 */
export function getLuminance(color: RGBAColor): number {
  // Using relative luminance formula
  const r = color.r / 255;
  const g = color.g / 255;
  const b = color.b / 255;

  const rsRGB = r <= 0.03928 ? r / 12.92 : ((r + 0.055) / 1.055) ** 2.4;
  const gsRGB = g <= 0.03928 ? g / 12.92 : ((g + 0.055) / 1.055) ** 2.4;
  const bsRGB = b <= 0.03928 ? b / 12.92 : ((b + 0.055) / 1.055) ** 2.4;

  return 0.2126 * rsRGB + 0.7152 * gsRGB + 0.0722 * bsRGB;
}

/**
 * Calculate contrast ratio between two colors
 * @param a First color
 * @param b Second color
 * @returns Contrast ratio (1-21)
 */
export function getContrastRatio(a: RGBAColor, b: RGBAColor): number {
  const lum1 = getLuminance(a);
  const lum2 = getLuminance(b);
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Check if text color has sufficient contrast against background
 * @param text Text color
 * @param background Background color
 * @param level WCAG level ('AA' or 'AAA')
 * @returns Whether contrast is sufficient
 */
export function hasGoodContrast(
  text: RGBAColor,
  background: RGBAColor,
  level: 'AA' | 'AAA' = 'AA'
): boolean {
  const ratio = getContrastRatio(text, background);
  const threshold = level === 'AAA' ? 7 : 4.5;
  return ratio >= threshold;
}
