export type FlashProgress = { phase: string; percentage: number };

/**
 * Must be called synchronously from a click handler: requestDevice() needs a user gesture,
 * and the first await here is the dynamic import, which is fast and keeps the gesture alive
 * in Chromium (transient activation lasts several seconds).
 */
export async function flashHex(
  hex: string,
  { onProgress, onLog }: { onProgress: (p: FlashProgress) => void; onLog: (line: string) => void },
): Promise<void> {
  const [{ MicronucleusFlasher, explainError }, { parseIntelHex }] = await Promise.all([
    import("@/vendor/flasher/micronucleus.js"),
    import("@/vendor/flasher/intelhex.js"),
  ]);
  const flasher = new MicronucleusFlasher({ onLog });
  try {
    const { image } = parseIntelHex(hex);
    await flasher.requestDevice();
    await flasher.flash(image, { onProgress });
  } catch (error) {
    throw new Error(explainError(error));
  } finally {
    await flasher.close().catch(() => {});
  }
}
