// 5x4 Color matrix fragment shader
// Used for color grading and color transformations

precision mediump float;

varying vec2 vTextureCoord;
uniform sampler2D uSampler;
uniform mat4 uColorMatrix;
uniform vec4 uColorOffset;

void main() {
  vec4 color = texture2D(uSampler, vTextureCoord);
  
  // Apply color matrix transformation
  vec4 result = uColorMatrix * color;
  
  // Add offset
  result += uColorOffset;
  
  // Clamp to valid range
  result = clamp(result, 0.0, 1.0);
  
  gl_FragColor = result;
}
