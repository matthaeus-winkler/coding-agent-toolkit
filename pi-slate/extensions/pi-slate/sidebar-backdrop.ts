import type { ThemeBg } from "@earendil-works/pi-coding-agent";
import { backgroundAnsi, parseColor, type Color, type TerminalColorMode } from "@earendil-works/pi-tui";

/**
 * Theme background roles the sidebar may reuse. Foreground roles are rejected: painting text in a
 * foreground token would make the sidebar unreadable the moment the theme changes.
 */
export const SIDEBAR_BACKDROP_TOKENS = [
  "selectedBg",
  "searchMatchBg",
  "userMessageBg",
  "customMessageBg",
  "toolPendingBg",
  "toolSuccessBg",
  "toolErrorBg",
] as const satisfies readonly ThemeBg[];

/** Custom messages already use the panel tone in every Slate theme. */
export const DEFAULT_SIDEBAR_BACKDROP = "customMessageBg";

function isBackdropToken(value: string): value is (typeof SIDEBAR_BACKDROP_TOKENS)[number] {
  return (SIDEBAR_BACKDROP_TOKENS as readonly string[]).includes(value);
}

/**
 * Normalize `sidebarBg` from `pi-slate.json`. Returns a theme token name or a color accepted by
 * `parseColor`. Missing, empty, `none` and `off` all mean the terminal background.
 */
export function parseSidebarBackdrop(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const text = value.trim();
  if (!text || text.toLowerCase() === "none" || text.toLowerCase() === "off") return undefined;
  if (isBackdropToken(text)) return text;
  try {
    parseColor(text);
    return text;
  } catch {
    return undefined;
  }
}

/** Resolve a normalized setting against the live theme; undefined means no background. */
export function sidebarBackdropColor(value: string | undefined, colors: Readonly<Record<string, Color>> | undefined): Color | undefined {
  if (!value) return undefined;
  if (isBackdropToken(value)) return colors?.[value];
  try {
    return parseColor(value);
  } catch {
    return undefined;
  }
}

/**
 * Wrap one painted row in a background. Foreground resets are `\x1b[39m`, but re-open after full
 * resets too so nested styles, fake cursors and older theme implementations cannot clear it.
 */
export function paintSidebarBackdrop(text: string, color: Color | undefined, mode: TerminalColorMode): string {
  if (!color || !text) return text;
  const open = backgroundAnsi(color, mode);
  // A reset is `ESC[m`, `ESC[0m` or `ESC[0;…m`; all of them clear the background.
  const reset = /\x1b\[(?:0*(?:;\d+(?:;\d+)*)?)m/g;
  return `${open}${text.replace(reset, match => `${match}${open}`)}\x1b[49m`;
}
