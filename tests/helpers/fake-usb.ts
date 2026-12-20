/** Mocked WebUSB devices that speak the Micronucleus control-transfer protocol. */

export type SetupPacket = {
  requestType: string;
  recipient: string;
  request: number;
  value: number;
  index: number;
};

export type Transfer = {
  direction: "in" | "out";
  setup: SetupPacket;
  /** Requested length (in) or payload (out). */
  length?: number;
  data?: Uint8Array;
};

export type FakeCalls = {
  transfers: Transfer[];
  erase: number;
  pageStart: number;
  words: number;
  start: number;
  /** Page addresses (setup.index) written, in order. */
  pageAddresses: number[];
  /** Declared page lengths (setup.value). */
  pageLengths: number[];
  open: number;
  close: number;
  attempts: number;
};

const newCalls = (): FakeCalls => ({
  transfers: [],
  erase: 0,
  pageStart: 0,
  words: 0,
  start: 0,
  pageAddresses: [],
  pageLengths: [],
  open: 0,
  close: 0,
  attempts: 0,
});

/** 6012 bytes, page 64, delay 6, ATtiny85 signature, flags 0, app v2. */
export const INFO_V2 = [0x17, 0x7c, 0x40, 0x06, 0x1e, 0x93, 0x00, 0x02];
/** 6012 bytes, page 64, delay 8. */
export const INFO_V1 = [0x17, 0x7c, 0x40, 0x08];

const dataView = (bytes: number[]) => new DataView(Uint8Array.from(bytes).buffer);

type Status = "ok" | "stall" | "babble";

export function fakeFlasherDevice(
  infoBytes: number[] = INFO_V2,
  major = 2,
  minor = 6,
  { eraseStatus = "ok", startStatus = "ok" }: { eraseStatus?: Status; startStatus?: Status } = {},
) {
  const calls = newCalls();
  const device = {
    deviceVersionMajor: major,
    deviceVersionMinor: minor,
    opened: false,
    configuration: { interfaces: [{ interfaceNumber: 0, claimed: false }] } as {
      interfaces: { interfaceNumber: number; claimed: boolean }[];
    } | null,
    async open() {
      calls.open++;
      this.opened = true;
    },
    async selectConfiguration() {},
    async claimInterface() {
      this.configuration!.interfaces[0].claimed = true;
    },
    async controlTransferIn(setup: SetupPacket, length: number) {
      calls.transfers.push({ direction: "in", setup, length });
      return { status: "ok" as Status, data: dataView(infoBytes) };
    },
    async controlTransferOut(setup: SetupPacket, data?: Uint8Array) {
      calls.transfers.push({ direction: "out", setup, data });
      switch (setup.request) {
        case 1:
          calls.pageStart++;
          calls.pageAddresses.push(setup.index);
          calls.pageLengths.push(setup.value);
          return { status: "ok" as Status };
        case 2:
          calls.erase++;
          return { status: eraseStatus };
        case 3:
          calls.words++;
          return { status: "ok" as Status };
        case 4:
          calls.start++;
          return { status: startStatus };
        default:
          throw new Error(`unexpected request ${setup.request}`);
      }
    },
    async close() {
      calls.close++;
      this.opened = false;
    },
  };
  return { device, calls };
}

/**
 * Reproduces the micronucleus "erase disconnection": after the erase request the board
 * leaves the bus and transfers throw NotFoundError until it comes back.
 */
export function fakeVanishingDevice(
  infoBytes: number[] = INFO_V1,
  major = 1,
  { reconnectAfter = 0 }: { reconnectAfter?: number } = {},
) {
  const calls = newCalls();
  const device = {
    deviceVersionMajor: major,
    deviceVersionMinor: 0,
    opened: false,
    gone: false,
    configuration: null as { interfaces: { interfaceNumber: number; claimed: boolean }[] } | null,
    /** The board returns to the bus (replug). */
    reconnect() {
      this.gone = false;
      this.opened = false;
      this.configuration = null;
    },
    tick() {
      if (!this.gone) return;
      calls.attempts++;
      if (calls.attempts > reconnectAfter) this.gone = false;
    },
    async open() {
      calls.open++;
      this.tick();
      if (this.opened) throw new DOMException("already open", "InvalidStateError");
      if (this.gone) throw new DOMException("gone", "NotFoundError");
      this.opened = true;
      this.configuration = { interfaces: [{ interfaceNumber: 0, claimed: false }] };
    },
    async selectConfiguration() {
      this.configuration = { interfaces: [{ interfaceNumber: 0, claimed: false }] };
    },
    async claimInterface() {},
    async controlTransferIn(setup: SetupPacket, length: number) {
      this.tick();
      if (this.gone) throw new DOMException("gone", "NotFoundError");
      calls.transfers.push({ direction: "in", setup, length });
      return { status: "ok" as Status, data: dataView(infoBytes) };
    },
    async controlTransferOut(setup: SetupPacket, data?: Uint8Array) {
      this.tick();
      if (this.gone) throw new DOMException("gone", "NotFoundError");
      calls.transfers.push({ direction: "out", setup, data });
      if (setup.request === 2) {
        calls.erase++;
        this.gone = true;
        this.opened = true;
      } else if (setup.request === 1) calls.pageStart++;
      else if (setup.request === 3) calls.words++;
      else if (setup.request === 4) calls.start++;
      return { status: "ok" as Status };
    },
    async close() {
      calls.close++;
      this.opened = false;
    },
  };
  return { device, calls };
}
