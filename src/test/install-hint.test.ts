import { describe, expect, it } from "vitest";

import { shouldShowInstallHint } from "@/lib/install-hint";

const iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148 Safari/604.1";
const android = "Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/126.0 Mobile Safari/537.36";
const desktop = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0 Safari/537.36";
const fresh = { standalone: false, seen: false };

describe("home screen hint", () => {
  it("shows to phone visitors on iPhone and Android", () => {
    expect(shouldShowInstallHint({ ...fresh, userAgent: iphone })).toBe(true);
    expect(shouldShowInstallHint({ ...fresh, userAgent: android })).toBe(true);
  });

  it("never shows on a computer", () => {
    expect(shouldShowInstallHint({ ...fresh, userAgent: desktop })).toBe(false);
  });

  it("shows only once", () => {
    expect(shouldShowInstallHint({ ...fresh, userAgent: iphone, seen: true })).toBe(false);
  });

  it("does not show once the app is on the home screen", () => {
    expect(shouldShowInstallHint({ ...fresh, userAgent: iphone, standalone: true })).toBe(false);
  });
});
