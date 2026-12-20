export const FLASH_LIMIT = 6012;

export type HexValidation = { ok: boolean; errors: string[]; bytes: number };

/** Structural validation of Intel HEX as the Digispark expects it. */
export function validateHex(text: string): HexValidation {
  const errors: string[] = [];
  const lines = text.replace(/\r/g, "").split("\n").filter((l) => l.length > 0);
  const data = new Map<number, number>();
  let eof = false;
  let expected = 0;
  let contiguous = true;
  let bytes = 0;

  lines.forEach((line, i) => {
    const n = i + 1;
    if (!line.startsWith(":")) return errors.push(`line ${n}: does not start with ':'`);
    if (!/^:([0-9A-Fa-f]{2})+$/.test(line)) return errors.push(`line ${n}: not hex`);
    const raw = line.slice(1).match(/../g)!.map((h) => parseInt(h, 16));
    const len = raw[0];
    if (raw.length !== len + 5) return errors.push(`line ${n}: length field ${len} does not match data`);
    if (raw.reduce((a, b) => a + b, 0) % 256 !== 0) return errors.push(`line ${n}: bad checksum`);
    const addr = (raw[1] << 8) | raw[2];
    const type = raw[3];
    if (eof) errors.push(`line ${n}: record after EOF`);
    if (type === 0x01) {
      eof = true;
    } else if (type === 0x00) {
      if (addr !== expected) contiguous = false;
      for (let k = 0; k < len; k++) data.set(addr + k, raw[4 + k]);
      expected = addr + len;
      bytes += len;
    } else {
      errors.push(`line ${n}: unsupported record type ${type}`);
    }
  });

  if (lines[lines.length - 1]?.toUpperCase() !== ":00000001FF") errors.push("missing EOF record");
  if (!contiguous) errors.push("data addresses are not contiguous from 0");
  if (bytes === 0) errors.push("no data");
  if (data.size > 0 && !data.has(0)) errors.push("data does not start at address 0");
  if (data.has(0) && data.has(1)) {
    const word = data.get(0)! | (data.get(1)! << 8);
    if (!((word & 0xf000) === 0xc000 || word === 0x940c)) {
      errors.push(`first word 0x${word.toString(16)} is not rjmp/jmp`);
    }
  }
  if (bytes > FLASH_LIMIT) errors.push(`${bytes} bytes exceeds ${FLASH_LIMIT}`);
  return { ok: errors.length === 0, errors, bytes };
}
