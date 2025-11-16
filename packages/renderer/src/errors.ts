/**
 * Renderer error classes
 */

/**
 * Base renderer error
 */
export class RendererError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RendererError';
    Object.setPrototypeOf(this, RendererError.prototype);
  }
}

/**
 * Initialization error
 */
export class RendererInitializationError extends RendererError {
  constructor(message: string) {
    super(message);
    this.name = 'RendererInitializationError';
    Object.setPrototypeOf(this, RendererInitializationError.prototype);
  }
}

/**
 * Resource loading error
 */
export class ResourceLoadError extends RendererError {
  constructor(resourceType: string, resourceId: string, originalError?: Error) {
    const errorMsg = originalError ? ' - ' + originalError.message : '';
    const message = 'Failed to load ' + resourceType + ': ' + resourceId + errorMsg;
    super(message);
    this.name = 'ResourceLoadError';
    Object.setPrototypeOf(this, ResourceLoadError.prototype);
  }
}

/**
 * Rendering error
 */
export class RenderingError extends RendererError {
  constructor(message: string, public readonly layerId?: string) {
    super(message);
    this.name = 'RenderingError';
    Object.setPrototypeOf(this, RenderingError.prototype);
  }
}

/**
 * Unsupported feature error
 */
export class UnsupportedFeatureError extends RendererError {
  constructor(feature: string, renderer: string) {
    super('Feature ' + feature + ' is not supported by ' + renderer + ' renderer');
    this.name = 'UnsupportedFeatureError';
    Object.setPrototypeOf(this, UnsupportedFeatureError.prototype);
  }
}
