// reconstructed from the esbuild bundle in eboot.bin

import '../assets/Inter-Regular.ttf';
import { Fragment, jsx, jsxs } from 'react/jsx-runtime';
import { FocusRing } from './FocusRing.jsx';
import { Icon } from './Icon.jsx';
import { colors } from './colors.js';
import { Text, motion, useIsFocused } from '@ps5-react/core';

  var BASE = { flexDirection: "row", flexShrink: 0, alignItems: "center", justifyContent: "center", gap: 12, borderRadius: 12 };
  var SIZE2 = { sm: { height: 48, paddingHorizontal: 18 }, md: { height: 60, paddingHorizontal: 24 }, lg: { height: 72, paddingHorizontal: 30 }, icon: { width: 60, height: 60 } };
  var BOX = {
    primary: { backgroundColor: "#0284c7", borderWidth: 1, borderColor: "#7dd3fc88", backgroundGradient: { type: "linear", angle: 160, stops: [{ color: "#ffffff44", offset: 0 }, { color: "#38bdf822", offset: 0.5 }, { color: "#00000018", offset: 1 }] } },
    secondary: { backgroundColor: "#131d33d9", borderWidth: 1, borderColor: "#ffffff2b", backgroundGradient: { type: "linear", angle: 160, stops: [{ color: "#ffffff1e", offset: 0 }, { color: "#ffffff05", offset: 0.65 }] } },
    // Over light art a bare line vanishes: the translucent fill keeps the button readable anywhere.
    outline: { borderWidth: 1, borderColor: "#7dd3fc66", backgroundColor: "#0b1222bf", backgroundGradient: { type: "linear", angle: 160, stops: [{ color: "#38bdf81a", offset: 0 }, { color: "#ffffff00", offset: 0.7 }] } },
    ghost: null
  };
  var FOCUSED_BOX = { primary: { backgroundColor: "#38bdf8", borderWidth: 1, borderColor: "#ffffffaa" }, secondary: { backgroundColor: "#1d2b47eb", borderWidth: 1, borderColor: "#7dd3fc88" }, outline: { backgroundColor: "#15233ed9", borderColor: "#ffffffaa" }, ghost: null };
  var TEXT = {
    primary: { fontFamily: "Inter-Regular", color: "#050811" },
    secondary: { fontFamily: "Inter-Regular", color: "#f8fafc" },
    outline: { fontFamily: "Inter-Regular", color: "#f8fafc" },
    ghost: { fontFamily: "Inter-Regular", color: "#94a3b8" }
  };
  var TEXT_SIZE = { sm: { fontSize: 21, lineHeight: 30 }, md: { fontSize: 21, lineHeight: 30 }, lg: { fontSize: 23 }, icon: { fontSize: 21, lineHeight: 30 } };
  var press2 = { scale: 0.95 };
  var pressMotion = { type: "tween", duration: 0.12, ease: "easeOut" };
  var ink = (variant, focused) => variant === "primary" ? colors.accentFg : variant === "ghost" && !focused ? colors.muted : colors.fg;
  function Content({ variant, size, label, icon, iconFill }) {
    const focused = useIsFocused();
    const color = ink(variant, focused);
    return /* @__PURE__ */ (0, jsxs)(Fragment, { children: [
      icon && /* @__PURE__ */ (0, jsx)(Icon, { name: icon, size: size === "icon" ? 20 : 16, color, fill: iconFill ? color : "none" }),
      label && /* @__PURE__ */ (0, jsx)(Text, { style: [TEXT[variant], TEXT_SIZE[size], focused && variant === "ghost" && { color: "#f8fafc" }], children: label })
    ] });
  }
  // `halo: false` gives a primary button the plain ring the page's other buttons have.
  function Button2({ variant = "secondary", size = "md", label, icon, iconFill, children, onPress, style, halo = true, ...rest2 }) {
    return /* @__PURE__ */ (0, jsxs)(
      motion.View,
      {
        ...rest2,
        onPress,
        whilePress: press2,
        transition: pressMotion,
        style: ({ focused }) => [BASE, SIZE2[size], BOX[variant], focused && FOCUSED_BOX[variant], style],
        children: [
          variant === "primary" && halo ? /* @__PURE__ */ (0, jsx)(FocusRing, { halo: true, radius: 6 }) : /* @__PURE__ */ (0, jsx)(FocusRing, {}),
          children,
          /* @__PURE__ */ (0, jsx)(Content, { variant, size, label, icon, iconFill })
        ]
      }
    );
  }

export { Button2 };
