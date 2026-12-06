import { Colors, withAlpha } from "@/constants/theme";

/**
 * Glass roles shared by every surface in the app. They derive from the active
 * theme so pitch black stays true black, light mode gets frosted white glass
 * and Material You accents tint the rim and glow.
 */
export interface GlassTokens {
  glassFill: string;
  glassFillStrong: string;
  glassBorder: string;
  glassBorderStrong: string;
  glassHighlight: string;
  glassShadow: string;
  glassGlow: string;
  glassTint: string;
  glassTintStrong: string;
  glassSheen: string;
  glassSpecular: string;
}

function isLightBackground(hex: string): boolean {
  const match = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return false;
  const r = parseInt(match[1].slice(0, 2), 16);
  const g = parseInt(match[1].slice(2, 4), 16);
  const b = parseInt(match[1].slice(4, 6), 16);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.55;
}

export function createGlassTokens(theme: typeof Colors.dark): GlassTokens {
  const light = isLightBackground(theme.backgroundRoot);

  return {
    glassFill: light
      ? "rgba(255, 255, 255, 0.62)"
      : withAlpha(theme.text, 0.055),
    glassFillStrong: light
      ? "rgba(255, 255, 255, 0.86)"
      : withAlpha(theme.text, 0.095),
    glassBorder: light
      ? "rgba(15, 23, 42, 0.10)"
      : withAlpha(theme.text, 0.14),
    glassBorderStrong: light
      ? withAlpha(theme.primary, 0.55)
      : withAlpha(theme.text, 0.32),
    glassHighlight: light
      ? "rgba(255, 255, 255, 0.95)"
      : withAlpha(theme.text, 0.32),
    glassShadow: light ? "rgba(15, 23, 42, 0.18)" : "rgba(0, 0, 0, 0.62)",
    glassGlow: withAlpha(theme.primary, 0.5),
    glassTint: withAlpha(theme.primary, light ? 0.1 : 0.14),
    glassTintStrong: withAlpha(theme.primary, light ? 0.18 : 0.26),
    glassSheen: withAlpha(theme.primaryLight, light ? 0.12 : 0.1),
    glassSpecular: light
      ? "rgba(255, 255, 255, 0.72)"
      : withAlpha(theme.text, 0.16),
  };
}

export interface TvPalette extends GlassTokens {
  root: string;
  panel: string;
  panelAlt: string;
  inset: string;
  focusBorder: string;
  focusFill: string;
  focusFillStrong: string;
  selection: string;
  accent: string;
  accentTint: string;
  accentTintStrong: string;
  accentBorder: string;
  border: string;
  borderSubtle: string;
  borderFaint: string;
  separator: string;
  text: string;
  textSecondary: string;
  text75: string;
  text60: string;
  text50: string;
  text45: string;
  text40: string;
  text35: string;
}

export function createTvPalette(theme: typeof Colors.dark): TvPalette {
  return {
    ...createGlassTokens(theme),
    root: theme.backgroundRoot,
    panel: theme.backgroundSecondary,
    panelAlt: theme.backgroundTertiary,
    inset: theme.backgroundRoot,
    // Theme-aware so light/pitch-black themes keep contrast (was hardcoded
    // #FFFFFF, which is invisible on light backgrounds).
    focusBorder: withAlpha(theme.text, 0.9),
    focusFill: withAlpha(theme.primary, 0.25),
    focusFillStrong: withAlpha(theme.primary, 0.4),
    selection: withAlpha(theme.primary, 0.2),
    accent: theme.primaryLight,
    accentTint: withAlpha(theme.primaryLight, 0.15),
    accentTintStrong: withAlpha(theme.primaryLight, 0.3),
    accentBorder: withAlpha(theme.primaryLight, 0.4),
    border: withAlpha(theme.text, 0.12),
    borderSubtle: withAlpha(theme.text, 0.08),
    borderFaint: withAlpha(theme.text, 0.06),
    separator: withAlpha(theme.text, 0.08),
    text: theme.text,
    textSecondary: theme.textSecondary,
    text75: withAlpha(theme.text, 0.75),
    text60: withAlpha(theme.text, 0.6),
    text50: withAlpha(theme.text, 0.5),
    text45: withAlpha(theme.text, 0.45),
    text40: withAlpha(theme.text, 0.4),
    text35: withAlpha(theme.text, 0.35),
  };
}
