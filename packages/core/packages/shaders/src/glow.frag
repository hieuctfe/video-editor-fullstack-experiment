// Glow effect fragment shader
// Creates a soft glow around bright areas

precision mediump float;

varying vec2 vTextureCoord;
uniform sampler2D uSampler;
uniform vec4 uGlowColor;
uniform float uStrength;
uniform vec2 uResolution;

// Simple glow using blurred bright areas
void main() {
  vec4 originalColor = texture2D(uSampler, vTextureCoord);
  
  // Sample surrounding pixels
  vec2 texelSize = 1.0 / uResolution;
  vec4 glow = vec4(0.0);
  float totalWeight = 0.0;
  
  // 3x3 kernel blur for glow
  for (int x = -2; x <= 2; x++) {
    for (int y = -2; y <= 2; y++) {
      vec2 offset = vec2(float(x), float(y)) * texelSize * 2.0;
      vec4 sample = texture2D(uSampler, vTextureCoord + offset);
      
      // Weight based on distance and brightness
      float distance = length(vec2(float(x), float(y)));
      float weight = exp(-distance * 0.5) * sample.a;
      
      glow += sample * weight;
      totalWeight += weight;
    }
  }
  
  if (totalWeight > 0.0) {
    glow /= totalWeight;
  }
  
  // Mix glow color with original
  vec4 glowEffect = glow * uGlowColor * uStrength;
  vec4 result = originalColor + glowEffect;
  
  gl_FragColor = vec4(result.rgb, originalColor.a);
}
