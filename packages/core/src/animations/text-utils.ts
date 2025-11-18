/**
 * Text Animation Utilities
 *
 * Provides utilities for character-by-character and word-by-word text animations.
 */

export interface CharacterInfo {
  char: string;
  index: number;
  x: number;
  y: number;
  width: number;
}

export interface WordInfo {
  word: string;
  startIndex: number;
  endIndex: number;
  characters: CharacterInfo[];
}

export interface TextMetrics {
  width: number;
  height: number;
  lineHeight: number;
}

/**
 * Calculate positions for each character in a text string
 * Takes into account canvas text properties (font, letterSpacing, etc.)
 */
export function calculateCharacterPositions(
  text: string,
  fontSize: number,
  fontFamily: string,
  letterSpacing: number = 0,
  lineHeight: number = 1.2,
  fontWeight: number | string = 400,
  fontStyle: string = 'normal',
  align: 'left' | 'center' | 'right' = 'center'
): CharacterInfo[] {
  const characters: CharacterInfo[] = [];
  const lines = text.split('\n');
  const actualLineHeight = fontSize * lineHeight;

  // Calculate total height for vertical centering
  const totalHeight = actualLineHeight * (lines.length - 1);
  const startY = -totalHeight / 2;

  let globalIndex = 0;

  lines.forEach((line, lineIndex) => {
    const lineY = startY + lineIndex * actualLineHeight;

    // Calculate character widths for this line
    const lineChars: CharacterInfo[] = [];
    let lineWidth = 0;

    // Measure each character
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      // Approximate character width based on font size
      // In a real implementation, we'd use canvas measureText for each character
      const charWidth = estimateCharWidth(char, fontSize, fontFamily, fontWeight, fontStyle);
      const effectiveSpacing = i < line.length - 1 ? letterSpacing : 0;

      lineChars.push({
        char,
        index: globalIndex++,
        x: lineWidth,
        y: lineY,
        width: charWidth,
      });

      lineWidth += charWidth + effectiveSpacing;
    }

    // Adjust X positions based on alignment
    let offsetX = 0;
    switch (align) {
      case 'center':
        offsetX = -lineWidth / 2;
        break;
      case 'right':
        offsetX = -lineWidth;
        break;
      case 'left':
      default:
        offsetX = 0;
        break;
    }

    // Apply offset and add to global characters array
    lineChars.forEach(charInfo => {
      characters.push({
        ...charInfo,
        x: charInfo.x + offsetX,
      });
    });

    // Add newline character info
    if (lineIndex < lines.length - 1) {
      globalIndex++; // Count the \n character
    }
  });

  return characters;
}

/**
 * Group characters into words with their positions
 */
export function groupCharactersIntoWords(
  text: string,
  characters: CharacterInfo[]
): WordInfo[] {
  const words: WordInfo[] = [];
  const lines = text.split('\n');

  let charIndex = 0;

  lines.forEach(line => {
    const lineWords = line.split(/\s+/).filter(w => w.length > 0);
    let lineCharOffset = 0;

    lineWords.forEach(word => {
      // Find the start index of this word in the line
      const wordStartInLine = line.indexOf(word, lineCharOffset);
      const wordEndInLine = wordStartInLine + word.length;

      const wordChars: CharacterInfo[] = [];
      for (let i = wordStartInLine; i < wordEndInLine; i++) {
        if (characters[charIndex + i]) {
          wordChars.push(characters[charIndex + i]);
        }
      }

      if (wordChars.length > 0) {
        words.push({
          word,
          startIndex: wordChars[0].index,
          endIndex: wordChars[wordChars.length - 1].index,
          characters: wordChars,
        });
      }

      lineCharOffset = wordEndInLine;
    });

    charIndex += line.length + 1; // +1 for newline
  });

  return words;
}

/**
 * Estimate character width based on font properties
 * This is an approximation; real implementation would use canvas measureText
 */
function estimateCharWidth(
  char: string,
  fontSize: number,
  _fontFamily: string,
  fontWeight: number | string,
  _fontStyle: string
): number {
  // Average character width is approximately 0.5-0.6 * fontSize for most fonts
  // This is a rough estimate and should be replaced with actual canvas measureText

  // Special characters have different widths
  const wideChars = ['W', 'M', '@', 'm', 'w'];
  const narrowChars = ['i', 'l', 'I', '!', '.', ',', ':', ';'];

  let widthMultiplier = 0.55; // Default

  if (wideChars.includes(char)) {
    widthMultiplier = 0.8;
  } else if (narrowChars.includes(char)) {
    widthMultiplier = 0.3;
  } else if (char === ' ') {
    widthMultiplier = 0.25;
  }

  // Adjust for font weight
  const weightMultiplier = typeof fontWeight === 'number' ?
    (fontWeight / 400) * 0.1 + 0.9 : 1.0;

  return fontSize * widthMultiplier * weightMultiplier;
}

/**
 * Calculate improved character positions using canvas context
 * This is the more accurate version that should be used when canvas is available
 */
export function calculateCharacterPositionsWithCanvas(
  ctx: {
    font: string;
    measureText: (text: string) => { width: number };
  },
  text: string,
  fontSize: number,
  fontFamily: string,
  letterSpacing: number = 0,
  lineHeight: number = 1.2,
  fontWeight: number | string = 400,
  fontStyle: string = 'normal',
  align: 'left' | 'center' | 'right' = 'center'
): CharacterInfo[] {
  const characters: CharacterInfo[] = [];
  const lines = text.split('\n');
  const actualLineHeight = fontSize * lineHeight;

  // Set font for measurement
  ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px ${fontFamily}`;

  // Calculate total height for vertical centering
  const totalHeight = actualLineHeight * (lines.length - 1);
  const startY = -totalHeight / 2;

  let globalIndex = 0;

  lines.forEach((line, lineIndex) => {
    const lineY = startY + lineIndex * actualLineHeight;

    // Calculate character widths for this line using canvas measurement
    const lineChars: CharacterInfo[] = [];
    let lineWidth = 0;

    // Measure each character
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      const charWidth = ctx.measureText(char).width;
      const effectiveSpacing = i < line.length - 1 ? letterSpacing : 0;

      lineChars.push({
        char,
        index: globalIndex++,
        x: lineWidth,
        y: lineY,
        width: charWidth,
      });

      lineWidth += charWidth + effectiveSpacing;
    }

    // Adjust X positions based on alignment
    let offsetX = 0;
    switch (align) {
      case 'center':
        offsetX = -lineWidth / 2;
        break;
      case 'right':
        offsetX = -lineWidth;
        break;
      case 'left':
      default:
        offsetX = 0;
        break;
    }

    // Apply offset and add to global characters array
    lineChars.forEach(charInfo => {
      characters.push({
        ...charInfo,
        x: charInfo.x + offsetX,
      });
    });

    // Add newline character info
    if (lineIndex < lines.length - 1) {
      globalIndex++; // Count the \n character
    }
  });

  return characters;
}
