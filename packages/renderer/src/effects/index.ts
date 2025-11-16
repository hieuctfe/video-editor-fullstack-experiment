/**
 * Effect implementations
 * Placeholders - will be fully implemented when needed
 */

export interface EffectRenderer {
  apply(target: any, params: any): void;
}

export class BlurEffect implements EffectRenderer {
  apply(_target: any, _params: any): void {
    throw new Error('BlurEffect not yet implemented');
  }
}

export class DropShadowEffect implements EffectRenderer {
  apply(_target: any, _params: any): void {
    throw new Error('DropShadowEffect not yet implemented');
  }
}

export class ColorMatrixEffect implements EffectRenderer {
  apply(_target: any, _params: any): void {
    throw new Error('ColorMatrixEffect not yet implemented');
  }
}

export class GlowEffect implements EffectRenderer {
  apply(_target: any, _params: any): void {
    throw new Error('GlowEffect not yet implemented');
  }
}

export class ChromaKeyEffect implements EffectRenderer {
  apply(_target: any, _params: any): void {
    throw new Error('ChromaKeyEffect not yet implemented');
  }
}
