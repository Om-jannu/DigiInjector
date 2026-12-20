// Hand-written types for the vendored intelhex.js (not part of the upstream copy).
export const DIGISPARK_USER_FLASH: number;
export function parseIntelHex(text: string): {
  image: Uint8Array;
  end: number;
  hasEof: boolean;
  records: number;
};
