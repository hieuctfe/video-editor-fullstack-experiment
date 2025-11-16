// Chroma key (green screen) fragment shader
// Removes a specified color from the image

precision mediump float;

varying vec2 vTextureCoord;
uniform sampler2D uSampler;
uniform vec3 uKeyColor;
uniform float uTolerance;
uniform float uSoftness;

// Convert RGB to YCbCr for better color matching
vec3 rgb2ycbcr(vec3 rgb) {
  float y = 0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b;
  float cb = (rgb.b - y) * 0.565;
  float cr = (rgb.r - y) * 0.713;
  return vec3(y, cb, cr);
}

void main() {
  vec4 color = texture2D(uSampler, vTextureCoord);
  
  // Convert both colors to YCbCr color space
  vec3 ycbcrKey = rgb2ycbcr(uKeyColor);
  vec3 ycbcrColor = rgb2ycbcr(color.rgb);
  
  // Calculate color difference (ignoring luminance)
  vec2 diff = ycbcrColor.yz - ycbcrKey.yz;
  float distance = length(diff);
  
  // Calculate alpha based on distance from key color
  float alpha = 1.0;
  
  if (distance < uTolerance) {
    // Inside tolerance - fully transparent
    alpha = 0.0;
  } else if (distance < uTolerance + uSoftness) {
    // In softness range - gradient transparency
    alpha = (distance - uTolerance) / uSoftness;
  }
  
  // Apply alpha
  gl_FragColor = vec4(color.rgb, color.a * alpha);
}
