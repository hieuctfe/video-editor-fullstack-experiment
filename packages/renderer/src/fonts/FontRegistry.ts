/**
 * Font loading and management
 */

import type { FontSpec } from '../types';

export class FontRegistry {
  private fonts: Map<string, FontSpec> = new Map();

  async loadFont(spec: FontSpec): Promise<void> {
    const key = this.getFontKey(spec);
    if (this.fonts.has(key)) return;
    
    // Placeholder - actual implementation will load fonts
    this.fonts.set(key, spec);
  }

  hasFont(spec: FontSpec): boolean {
    return this.fonts.has(this.getFontKey(spec));
  }

  private getFontKey(spec: FontSpec): string {
    return spec.family + '-' + spec.weight + '-' + spec.style;
  }
}
