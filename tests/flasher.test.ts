import { afterEach, describe, expect, it, vi } from "vitest";
import { MicronucleusFlasher, readDeviceInfo } from "@/vendor/flasher/micronucleus.js";
import { parseIntelHex } from "@/vendor/flasher/intelhex.js";
import { TEMPLATES } from "@/lib/templates";
import { generateSketch, newLine } from "@/lib/sketch";
import { INFO_V1, fakeFlasherDevice, fakeVanishingDevice } from "./helpers/fake-usb";
import { compileSource } from "./helpers/node-compiler";

type Progress = { phase: string; percentage: number };

/** rjmp .+0x8e*2 at address 0, then filler. */
function image(length: number, firstWord: [number, number] = [0x8e, 0xc0]): Uint8Array {
  const img = new Uint8Array(length).fill(0x11);
  img[0] = firstWord[0];
  img[1] = firstWord[1];
  return img;
}

async function connected(device: object, opts: Partial<ConstructorParameters<typeof MicronucleusFlasher>[0]> = {}) {
  const flasher = new MicronucleusFlasher({ reconnectAttempts: 3, reconnectDelayMs: 1, ...opts });
  Object.assign(flasher, { usb: device });
  flasher.info = await readDeviceInfo(device as never);
  return flasher;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("device info read", () => {
  it("uses vendor/device control transfer IN request 0 with length 8 on v2", async () => {
    const { device, calls } = fakeFlasherDevice();
    await readDeviceInfo(device as never);
    expect(calls.transfers).toEqual([
      {
        direction: "in",
        setup: { requestType: "vendor", recipient: "device", request: 0, value: 0, index: 0 },
        length: 8,
      },
    ]);
  });

  it("asks a v1 bootloader for exactly 4 bytes", async () => {
    const { device, calls } = fakeFlasherDevice(INFO_V1, 1, 0);
    const info = await readDeviceInfo(device as never);
    expect(calls.transfers[0].length).toBe(4);
    expect(calls.transfers[0].setup).toMatchObject({ requestType: "vendor", recipient: "device", request: 0 });
    expect(info).toMatchObject({ major: 1, flashSize: 6012, pageSize: 64, pages: 94 });
  });
});

describe("flash protocol (v2)", () => {
  it("erases, writes pages then words, then starts, with monotonic progress", async () => {
    const { device, calls } = fakeFlasherDevice();
    const flasher = await connected(device);
    const events: Progress[] = [];
    await flasher.flash(image(2692), { onProgress: (p) => events.push(p as Progress) });

    const requests = calls.transfers.filter((t) => t.direction === "out").map((t) => t.setup.request);
    expect(requests[0]).toBe(2);
    expect(requests.at(-1)).toBe(4);
    expect(calls.erase).toBe(1);
    expect(calls.start).toBe(1);
    // After the erase come only request-1 / request-3 transfers, until the start.
    const middle = requests.slice(1, -1);
    expect(new Set(middle)).toEqual(new Set([1, 3]));
    // Each page: one request 1 followed by 16 word transfers (64-byte page / 4).
    expect(middle[0]).toBe(1);
    expect(calls.words).toBe(calls.pageStart * 16);
    for (const t of calls.transfers.filter((x) => x.setup.request === 1)) {
      expect(t.setup).toMatchObject({ requestType: "vendor", recipient: "device", value: 64 });
    }
    // Last page of the user area is always written.
    expect(calls.pageAddresses.at(-1)).toBe(6016 - 64);

    const phases = events.map((e) => e.phase);
    expect(phases[0]).toBe("erasing");
    expect(phases.indexOf("erasing")).toBeLessThan(phases.indexOf("reconnecting"));
    expect(phases.indexOf("reconnecting")).toBeLessThan(phases.indexOf("writing"));
    expect(phases.indexOf("writing")).toBeLessThan(phases.indexOf("starting"));
    expect(phases.at(-1)).toBe("done");
    const pct = events.map((e) => e.percentage);
    expect(pct).toEqual([...pct].sort((a, b) => a - b));
    expect(pct.at(-1)).toBe(100);
  });

  it("flashes an image of exactly 6012 bytes", async () => {
    const { device, calls } = fakeFlasherDevice();
    const flasher = await connected(device);
    await flasher.flash(image(6012));
    expect(calls.erase).toBe(1);
    expect(calls.pageAddresses.length).toBe(94);
    expect(calls.start).toBe(1);
  });

  it("rejects 6013 bytes before any erase", async () => {
    const { device, calls } = fakeFlasherDevice();
    const flasher = await connected(device);
    await expect(flasher.flash(image(6013))).rejects.toThrow(/6013/);
    expect(calls.erase).toBe(0);
    expect(calls.transfers.filter((t) => t.direction === "out")).toHaveLength(0);
  });

  it("rejects a first word that is not a jump before any erase", async () => {
    const { device, calls } = fakeFlasherDevice();
    const flasher = await connected(device);
    await expect(flasher.flash(image(100, [0x00, 0x00]))).rejects.toThrow(/jmp\/rjmp/);
    expect(calls.erase).toBe(0);
  });

  it("rejects an empty image before any erase", async () => {
    const { device, calls } = fakeFlasherDevice();
    const flasher = await connected(device);
    await expect(flasher.flash(new Uint8Array(0))).rejects.toThrow(/vac/);
    expect(calls.erase).toBe(0);
  });
});

describe("flash protocol (v1)", () => {
  it("sends full pages as data with request 1 and never uses request 3", async () => {
    const { device, calls } = fakeFlasherDevice(INFO_V1, 1, 0);
    const flasher = await connected(device);
    await flasher.flash(image(500), { protocol: "v1" });
    expect(calls.words).toBe(0);
    expect(new Set(calls.pageLengths)).toEqual(new Set([64]));
    const writes = calls.transfers.filter((t) => t.setup.request === 1);
    expect(writes.every((t) => t.data?.length === 64)).toBe(true);
  });
});

describe("errors", () => {
  it("throws when the erase returns a non-ok, non-stall status", async () => {
    const { device } = fakeFlasherDevice(undefined, 2, 6, { eraseStatus: "babble" });
    const flasher = await connected(device);
    await expect(flasher.flash(image(100))).rejects.toThrow(/borrado fall/);
  });

  it("throws when the start request returns a non-ok, non-stall status", async () => {
    const { device } = fakeFlasherDevice(undefined, 2, 6, { startStatus: "babble" });
    const flasher = await connected(device);
    await expect(flasher.flash(image(100))).rejects.toThrow(/arranque fall/);
  });

  it("throws and keeps erased=true when the board vanishes after the erase, then resumes without erasing", async () => {
    const { device, calls } = fakeVanishingDevice(undefined, 1, { reconnectAfter: Infinity });
    await device.open();
    const flasher = await connected(device);
    await expect(flasher.flash(image(300), { protocol: "v1" })).rejects.toThrow(/no volvió a responder/);
    expect(calls.erase).toBe(1);
    expect(calls.pageStart).toBe(0);
    expect(flasher.erased).toBe(true);

    device.reconnect();
    flasher.info = await readDeviceInfo(device as never);
    const events: Progress[] = [];
    await flasher.flash(image(300), { protocol: "v1", onProgress: (p) => events.push(p as Progress) });
    expect(calls.erase).toBe(1);
    expect(calls.pageStart).toBeGreaterThan(0);
    expect(calls.start).toBe(1);
    expect(events[0].phase).toBe("resuming");
    expect(flasher.erased).toBe(false);
  });

  it("recovers when the board comes back a few attempts after the erase", async () => {
    const { device, calls } = fakeVanishingDevice(undefined, 1, { reconnectAfter: 2 });
    await device.open();
    const flasher = await connected(device, { reconnectAttempts: 30 });
    await flasher.flash(image(300), { protocol: "v1" });
    expect(calls.erase).toBe(1);
    expect(calls.start).toBe(1);
  });

  it("refuses to flash before a device is connected", async () => {
    const flasher = new MicronucleusFlasher();
    await expect(flasher.flash(image(100))).rejects.toThrow(/conect/);
  });

  it("requestDevice explains when WebUSB is missing", async () => {
    vi.stubGlobal("navigator", {});
    const flasher = new MicronucleusFlasher();
    await expect(flasher.requestDevice()).rejects.toThrow(/WebUSB/);
  });

  it("requestDevice filters on the Micronucleus VID/PID", async () => {
    const { device } = fakeFlasherDevice();
    const requestDevice = vi.fn(async () => device);
    vi.stubGlobal("navigator", { usb: { requestDevice, getDevices: async () => [] } });
    const flasher = new MicronucleusFlasher();
    const info = await flasher.requestDevice();
    expect(requestDevice).toHaveBeenCalledWith({ filters: [{ vendorId: 0x16d0, productId: 0x0753 }] });
    expect(info).toMatchObject({ flashSize: 6012 });
  });
});

describe("integration: compiled template into the fake device", () => {
  it("flashes the Open Notepad hex and writes data pages plus the last page", async () => {
    const template = TEMPLATES.find((t) => t.id === "open-notepad")!;
    const { hex, bytesFlash } = await compileSource(generateSketch(template.lines.map(newLine)));
    const { image: img } = parseIntelHex(hex);
    expect(img.length).toBe(bytesFlash);

    const { device, calls } = fakeFlasherDevice();
    const flasher = await connected(device);
    await flasher.flash(img);

    const pageSize = 64;
    const lastPage = 6016 - pageSize;
    let expected = 1; // the last page is always written
    for (let p = 0; p * pageSize < img.length; p++) {
      const slice = img.slice(p * pageSize, (p + 1) * pageSize);
      if (p * pageSize < lastPage && slice.some((b) => b !== 0xff)) expected++;
    }
    expect(calls.pageStart).toBe(expected);
    expect(expected).toBe(Math.ceil(img.length / pageSize) + 1);
    expect(calls.words).toBe(calls.pageStart * 16);
    expect(calls.erase).toBe(1);
    expect(calls.start).toBe(1);
  });
});
