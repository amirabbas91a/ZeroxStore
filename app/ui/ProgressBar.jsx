import { jsx, jsxs } from 'react/jsx-runtime';
import { useLocale } from '../i18n/index.js';
import { px } from './scale.js';
import { View, motion } from '@ps5-react/core';

  var glide = { type: "tween", duration: 0.05, ease: "linear" };
  function ProgressBar({ fraction: fraction2, width, active: active2 }) {
    const { rtl } = useLocale();
    const clamped = Math.max(0, Math.min(1, Number.isFinite(fraction2) ? fraction2 : 0));
    return /* @__PURE__ */ (0, jsx)(View, { style: [{ height: 10, overflow: "hidden", borderRadius: 14999, backgroundColor: "#0c1426", borderWidth: 1, borderColor: "#ffffff24" }, { width: px(width) }], children: /* @__PURE__ */ (0, jsxs)(
      motion.View,
      {
        style: active2 ? { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, borderRadius: 14999, backgroundGradient: { type: "linear", to: rtl ? "left" : "right", stops: [{ color: "#0284c7", offset: 0 }, { color: "#38bdf8", offset: 0.78 }, { color: "#e0f2fe", offset: 1 }] } } : { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, borderRadius: 14999, backgroundColor: "#475569" },
        initial: false,
        animate: { x: (rtl ? 1 : -1) * (1 - clamped) * width },
        transition: glide,
        children: [
          active2 ? /* @__PURE__ */ (0, jsx)(View, { style: { position: "absolute", top: 0, bottom: 0, ...(rtl ? { left: 0 } : { right: 0 }), width: 10, borderRadius: 14999, backgroundColor: "#ffffffcc" } }) : null
        ]
      }
    ) });
  }

export { ProgressBar, glide };
