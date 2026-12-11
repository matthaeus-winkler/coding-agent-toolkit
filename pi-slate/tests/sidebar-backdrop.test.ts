import assert from "node:assert/strict";
import test from "node:test";
import { rgbColor } from "@earendil-works/pi-tui";
import { parseSidebarBackdrop, paintSidebarBackdrop, sidebarBackdropColor } from "../extensions/pi-slate/sidebar-backdrop.ts";

test("sidebar backdrop accepts background tokens and colors", () => {
  for (const token of ["selectedBg", "customMessageBg", "toolPendingBg"]) {
    assert.equal(parseSidebarBackdrop(token), token);
  }
  assert.equal(parseSidebarBackdrop(" #1F2335 "), "#1F2335");
  assert.equal(parseSidebarBackdrop("#abc"), "#abc");
  assert.equal(parseSidebarBackdrop("oklch(0.3 0.02 250)"), "oklch(0.3 0.02 250)");
});

test("sidebar backdrop rejects foreground tokens, empty values and unknown colors", () => {
  for (const value of [undefined, null, 42, "", "  ", "none", "off", "accent", "muted", "red", "#12"]) {
    assert.equal(parseSidebarBackdrop(value), undefined, String(value));
  }
});

test("sidebar backdrop resolves tokens from the active theme", () => {
  const colors = { customMessageBg: rgbColor(4, 5, 6), selectedBg: rgbColor(7, 8, 9) };
  assert.deepEqual(sidebarBackdropColor("customMessageBg", colors), rgbColor(4, 5, 6));
  assert.deepEqual(sidebarBackdropColor("#010203", colors), rgbColor(1, 2, 3));
  assert.equal(sidebarBackdropColor("customMessageBg", undefined), undefined);
  assert.equal(sidebarBackdropColor("accent", colors), undefined);
  assert.equal(sidebarBackdropColor("#12", colors), undefined);
});

test("sidebar backdrop stays open across full resets and closes at the row end", () => {
  const open = "\x1b[48;2;1;2;3m";
  assert.equal(paintSidebarBackdrop("│row│", rgbColor(1, 2, 3), "truecolor"), `${open}│row│\x1b[49m`);
  assert.equal(paintSidebarBackdrop("a\x1b[0mb", rgbColor(1, 2, 3), "truecolor"),
    `${open}a\x1b[0m${open}b\x1b[49m`);
  assert.equal(paintSidebarBackdrop("a\x1b[39mb", rgbColor(1, 2, 3), "truecolor"),
    `${open}a\x1b[39mb\x1b[49m`);
  assert.equal(paintSidebarBackdrop("a\x1b[0;1mb", rgbColor(1, 2, 3), "truecolor"),
    `${open}a\x1b[0;1m${open}b\x1b[49m`);
  assert.equal(paintSidebarBackdrop("a\x1b[mb", rgbColor(1, 2, 3), "truecolor"),
    `${open}a\x1b[m${open}b\x1b[49m`);
  assert.equal(paintSidebarBackdrop("row", undefined, "truecolor"), "row");
  assert.equal(paintSidebarBackdrop("", rgbColor(1, 2, 3), "truecolor"), "");
});
