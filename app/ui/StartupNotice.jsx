import '../assets/Inter-Regular.ttf';
import '../assets/JetBrainsMono-Regular.ttf';
import { jsx, jsxs } from 'react/jsx-runtime';
import brandIcon from '../sce_sys/icon0.png';
import { Button2 } from './Button.jsx';
import { EASE_OUT } from './ease.js';
import { VERSION } from '../version.js';
import { FocusScope, Image, Text, View, motion } from '@ps5-react/core';

  function StartupNotice({ onDone }) {
    const feat = (title, desc) => /* @__PURE__ */ (0, jsxs)(View, { style: { flex: 1, padding: 22, borderRadius: 18, backgroundColor: "#111c36e6", borderWidth: 1, borderColor: "#ffffff26", gap: 6, backgroundGradient: { type: "linear", angle: 160, stops: [{ color: "#ffffff18", offset: 0 }, { color: "#38bdf80c", offset: 0.7 }] } }, children: [
      /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 21, fontWeight: 700, color: "#7dd3fc" }, children: title }),
      /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, color: "#cbd5e1", lineHeight: 26 }, children: desc })
    ] });
    return /* @__PURE__ */ (0, jsx)(FocusScope, { trap: true, autoFocus: true, onBack: () => true, onAction: () => true, children: /* @__PURE__ */ (0, jsxs)(View, { style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, zIndex: 60, backgroundColor: "#050811", direction: "ltr", alignItems: "center", justifyContent: "center", backgroundGradient: { type: "radial", stops: [{ color: "#0e244d", offset: 0 }, { color: "#050811", offset: 0.78 }] } }, children: [
      /* @__PURE__ */ (0, jsxs)(motion.View, { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { type: "tween", duration: 0.4, ease: EASE_OUT }, style: { width: 1280, padding: 48, borderRadius: 28, backgroundColor: "#0b1326eb", borderWidth: 1, borderColor: "#7dd3fc44", alignItems: "center", gap: 28, backgroundGradient: { type: "linear", angle: 155, stops: [{ color: "#ffffff1e", offset: 0 }, { color: "#38bdf810", offset: 0.5 }, { color: "#00000022", offset: 1 }] } }, children: [
        /* @__PURE__ */ (0, jsxs)(View, { style: { flexDirection: "row", alignItems: "center", gap: 18 }, children: [
          /* @__PURE__ */ (0, jsx)(Image, { source: brandIcon, resizeMode: "contain", style: { width: 64, height: 64 } }),
          /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 4 }, children: [
            /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 36, fontWeight: 700, color: "#f8fafc", letterSpacing: -1 }, children: "ZeroxStore" }),
            /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "JetBrainsMono-Regular", fontSize: 19, color: "#7dd3fc" }, children: `VERSION ${VERSION}  \u2022  PLAYSTATION STORE LIQUID GLASS EDITION` })
          ] })
        ] }),
        /* @__PURE__ */ (0, jsxs)(View, { style: { flexDirection: "row", gap: 18, width: 1180 }, children: [
          feat("Persistent Download Engine", "Dual atomic disk checkpoints survive console power-off, restarts, and disconnects."),
          feat("Smart HTTP Range Resume", "Validates partial files and auto-refreshes expired links without losing downloaded bytes."),
          feat("Premium Liquid Glass UI", "Multi-layer translucent glass panels, live download dashboard, and IDM scheduler.")
        ] }),
        /* @__PURE__ */ (0, jsx)(Button2, { variant: "primary", size: "lg", label: "Enter ZeroxStore", autoFocus: true, onPress: onDone })
      ] })
    ] }) });
  }

export { StartupNotice };
