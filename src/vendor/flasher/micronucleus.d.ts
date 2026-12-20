// Hand-written types for the vendored micronucleus.js (not part of the upstream copy).
export const FASE_ETIQUETAS: Record<string, string>;
export type DeviceInfo = {
  major: number;
  minor: number;
  flashSize: number;
  pageSize: number;
  pages: number;
  bootloaderStart: number;
  writeDelay: number;
  eraseDelay: number;
  signature: number[] | null;
  featureFlags: number | null;
  appVersion: number | null;
};
export function readDeviceInfo(usb: unknown): Promise<DeviceInfo>;
export function explainError(error: unknown): string;

export type FlashProgressEvent = { phase: string; percentage: number; [key: string]: unknown };

export class MicronucleusFlasher {
  constructor(options?: {
    vendorId?: number;
    productId?: number;
    onLog?: (line: string) => void;
    reconnectAttempts?: number;
    reconnectDelayMs?: number;
  });
  usb: unknown;
  info: DeviceInfo | null;
  erased: boolean;
  connected: boolean;
  requestDevice(): Promise<unknown>;
  flash(
    firmware: Uint8Array,
    options?: { protocol?: "auto" | "v1" | "v2"; onProgress?: (p: FlashProgressEvent) => void },
  ): Promise<void>;
  close(): Promise<void>;
}
