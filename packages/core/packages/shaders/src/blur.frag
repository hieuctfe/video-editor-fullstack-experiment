// Two-pass Gaussian blur fragment shader
// This implements a separable Gaussian blur for better performance

precision mediump float;

varying vec2 vTextureCoord;
uniform sampler2D uSampler;
uniform vec2 uDirection; // (1.0, 0.0) for horizontal, (0.0, 1.0) for vertical
uniform float uRadius;
uniform vec2 uResolution;

// Gaussian weights for 9-tap blur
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
}
