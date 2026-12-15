/** Colorways for the on-screen keyboard. "studio" follows the light/dark theme. */
export type KeyboardTheme = "studio" | "retro" | "sakura" | "matcha" | "ocean" | "carbon";

export interface Colorway {
  label: string;
  caseTop: string;
  caseBottom: string;
  plate: string;
  alpha: string;
  mod: string;
  accent: string;
  legendAlpha: string;
  legendMod: string;
  legendAccent: string;
}

export const KEYBOARD_THEMES: Record<Exclude<KeyboardTheme, "studio">, Colorway> = {
  retro: {
    label: "Retro",
    caseTop: "#ddd5c4",
    caseBottom: "#c2b9a6",
    plate: "#3a352d",
    alpha: "#efe8d8",
    mod: "#a59d8e",
    accent: "#c8553d",
    legendAlpha: "#4a4237",
    legendMod: "#f6f1e6",
    legendAccent: "#fff6ef",
  },
  sakura: {
    label: "Sakura",
    caseTop: "#25232a",
    caseBottom: "#141317",
    plate: "#08080a",
    alpha: "#f3c4cd",
    mod: "#2f2d33",
    accent: "#e3869a",
    legendAlpha: "#41282f",
    legendMod: "#f3c4cd",
    legendAccent: "#2b1419",
  },
  matcha: {
    label: "Matcha",
    caseTop: "#ebe8de",
    caseBottom: "#d0ccbe",
    plate: "#2f3a2c",
    alpha: "#f4f1e7",
    mod: "#86a171",
    accent: "#4f6f43",
    legendAlpha: "#3d4a36",
    legendMod: "#f4f1e7",
    legendAccent: "#f4f1e7",
  },
  ocean: {
    label: "Ocean",
    caseTop: "#17263a",
    caseBottom: "#0b1420",
    plate: "#04080d",
    alpha: "#27405a",
    mod: "#172b42",
    accent: "#2ec4b6",
    legendAlpha: "#d3e8f2",
    legendMod: "#86adc6",
    legendAccent: "#05201d",
  },
  carbon: {
    label: "Carbon",
    caseTop: "#2b2b2d",
    caseBottom: "#19191a",
    plate: "#0a0a0a",
    alpha: "#3b3b3e",
    mod: "#232325",
    accent: "#ff7a1a",
    legendAlpha: "#f1f1f1",
    legendMod: "#a3a3a6",
    legendAccent: "#1d0f00",
  },
};

/** CSS custom properties that recolor both keyboard styles. */
export function themeVars(theme: KeyboardTheme): Record<string, string> | undefined {
  if (theme === "studio") return undefined;
  const c = KEYBOARD_THEMES[theme];
  return {
    "--case-top": c.caseTop,
    "--case-bottom": c.caseBottom,
    "--plate": c.plate,
    "--cap-alpha": c.alpha,
    "--cap-mod": c.mod,
    "--cap-accent": c.accent,
    "--legend-alpha": c.legendAlpha,
    "--legend-mod": c.legendMod,
    "--legend-accent": c.legendAccent,
    "--slab-top": c.caseTop,
    "--slab-bottom": c.caseBottom,
    "--flat-key": c.alpha,
    "--flat-legend": c.legendAlpha,
    "--accent": c.accent,
    "--accent-ink": c.legendAccent,
  };
}
