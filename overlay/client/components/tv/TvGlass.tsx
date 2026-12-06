import React, { useMemo } from "react";
import {
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { useTheme } from "@/hooks/useTheme";
import { createTvPalette } from "./tvPalette";

interface TvGlassProps {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Corner radius of the glass surface. */
  radius?: number;
  /** D-pad focus state — brighter edge and accent glow. */
  focused?: boolean;
  /** Tint the border with the active accent even when unfocused. */
  accent?: boolean;
  /** Draw the liquid sheen orbs (disable for dense lists). */
  sheen?: boolean;
  elevation?: "low" | "high";
}

/**
 * Liquid-glass surface for the TV chrome.
 *
 * A translucent fill, a 1px specular top highlight, a soft inner edge and two
 * low-opacity accent orbs are layered inside the shape to fake refraction
 * without a backdrop blur — which keeps D-pad scrolling smooth on TV boxes.
 * Every colour derives from the active theme (light / dark / pitch black +
 * Material You accents), so glass inherits the palette instead of hardcoding.
 */
export function TvGlass({
  children,
  style,
  radius = 20,
  focused = false,
  accent = false,
  sheen = true,
  elevation = "low",
}: TvGlassProps) {
  const { theme } = useTheme();
  const c = useMemo(() => createTvPalette(theme), [theme]);

  return (
    <View
      style={[
        styles.shell,
        {
          borderRadius: radius,
          backgroundColor: focused ? c.glassFillStrong : c.glassFill,
          borderColor: focused
            ? c.glassBorderStrong
            : accent
              ? c.accentBorder
              : c.glassBorder,
          shadowColor: focused ? c.glassGlow : c.glassShadow,
          shadowOpacity: focused ? 0.55 : 0.32,
          elevation: elevation === "high" ? 12 : 4,
        },
        style,
      ]}
    >
      <View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, styles.clip, { borderRadius: radius }]}
      >
        {/* Specular top edge — the "glass lip". */}
        <View
          style={[
            styles.highlight,
            {
              backgroundColor: c.glassHighlight,
              opacity: focused ? 1 : 0.7,
            },
          ]}
        />
        {sheen ? (
          <>
            <View
              style={[styles.orbTop, { backgroundColor: c.glassTint }]}
            />
            <View
              style={[styles.orbBottom, { backgroundColor: c.glassSheen }]}
            />
          </>
        ) : null}
        {/* Inner rim keeps the surface readable over bright artwork. */}
        <View
          style={[
            styles.innerEdge,
            {
              borderColor: c.glassSpecular,
              borderRadius: Math.max(radius - 2, 2),
            },
          ]}
        />
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    borderWidth: 1,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 24,
  },
  clip: {
    overflow: "hidden",
  },
  highlight: {
    position: "absolute",
    top: 0,
    left: 16,
    right: 16,
    height: 1,
    borderRadius: 1,
  },
  orbTop: {
    position: "absolute",
    width: 240,
    height: 130,
    borderRadius: 120,
    top: -80,
    left: -50,
    opacity: 0.9,
  },
  orbBottom: {
    position: "absolute",
    width: 200,
    height: 150,
    borderRadius: 110,
    bottom: -100,
    right: -50,
    opacity: 0.75,
  },
  innerEdge: {
    position: "absolute",
    top: 1,
    left: 1,
    right: 1,
    bottom: 1,
    borderWidth: 1,
    opacity: 0.22,
  },
});
