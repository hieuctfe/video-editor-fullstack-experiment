/**
 * @video-editor/shaders
 *
 * GLSL shader sources for WebGL effects
 */

// Import shader files as strings
// Note: In a real build setup, these would be imported using a loader
// For now, we'll export the shader code directly

export const blurShader = `// Two-pass Gaussian blur fragment shader
precision mediump float;
varying vec2 vTextureCoord;
uniform sampler2D uSampler;
uniform vec2 uDirection;
uniform float uRadius;
uniform vec2 uResolution;

const float weights[5] = float[](0.227027, 0.1945946, 0.1216216, 0.054054, 0.016216);

void main() {
  vec2 texelSize = 1.0 / uResolution;
  vec2 direction = normalize(uDirection) * texelSize * uRadius;
  vec4 result = texture2D(uSampler, vTextureCoord) * weights[0];
  for (int i = 1; i < 5; i++) {
    vec2 offset = direction * float(i);
    result += texture2D(uSampler, vTextureCoord + offset) * weights[i];
    result += texture2D(uSampler, vTextureCoord - offset) * weights[i];
  }
  gl_FragColor = result;
}`;

export const colorMatrixShader = `// 5x4 Color matrix fragment shader
precision mediump float;
varying vec2 vTextureCoord;
uniform sampler2D uSampler;
uniform mat4 uColorMatrix;
uniform vec4 uColorOffset;

void main() {
  vec4 color = texture2D(uSampler, vTextureCoord);
  vec4 result = uColorMatrix * color;
  result += uColorOffset;
  result = clamp(result, 0.0, 1.0);
  gl_FragColor = result;
}`;

export const glowShader = `// Glow effect fragment shader
precision mediump float;
varying vec2 vTextureCoord;
uniform sampler2D uSampler;
uniform vec4 uGlowColor;
uniform float uStrength;
uniform vec2 uResolution;

void main() {
  vec4 originalColor = texture2D(uSampler, vTextureCoord);
  vec2 texelSize = 1.0 / uResolution;
  vec4 glow = vec4(0.0);
  float totalWeight = 0.0;
  
  for (int x = -2; x <= 2; x++) {
    for (int y = -2; y <= 2; y++) {
      vec2 offset = vec2(float(x), float(y)) * texelSize * 2.0;
      vec4 sample = texture2D(uSampler, vTextureCoord + offset);
      float distance = length(vec2(float(x), float(y)));
      float weight = exp(-distance * 0.5) * sample.a;
      glow += sample * weight;
      totalWeight += weight;
    }
  }
  
  if (totalWeight > 0.0) {
    glow /= totalWeight;
  }
  
  vec4 glowEffect = glow * uGlowColor * uStrength;
  vec4 result = originalColor + glowEffect;
  gl_FragColor = vec4(result.rgb, originalColor.a);
}`;

export const chromaKeyShader = `// Chroma key fragment shader
precision mediump float;
varying vec2 vTextureCoord;
uniform sampler2D uSampler;
uniform vec3 uKeyColor;
uniform float uTolerance;
uniform float uSoftness;

vec3 rgb2ycbcr(vec3 rgb) {
  float y = 0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b;
  float cb = (rgb.b - y) * 0.565;
  float cr = (rgb.r - y) * 0.713;
  return vec3(y, cb, cr);
}

void main() {
  vec4 color = texture2D(uSampler, vTextureCoord);
  vec3 ycbcrKey = rgb2ycbcr(uKeyColor);
  vec3 ycbcrColor = rgb2ycbcr(color.rgb);
  vec2 diff = ycbcrColor.yz - ycbcrKey.yz;
  float distance = length(diff);
  
  float alpha = 1.0;
  if (distance < uTolerance) {
    alpha = 0.0;
  } else if (distance < uTolerance + uSoftness) {
    alpha = (distance - uTolerance) / uSoftness;
  }
  
  gl_FragColor = vec4(color.rgb, color.a * alpha);
}`;
