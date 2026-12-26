import '../assets/Inter-Regular.ttf';
import '../assets/JetBrainsMono-Regular.ttf';
import { jsx, jsxs } from 'react/jsx-runtime';
import { formatTimeLeft } from './format.js';
import { fractionOf, useProgress } from './useQueue.js';
import { SPAN_MAX, fitBytes } from '../i18n/fit.js';
import { useT } from '../i18n/index.js';
import { formatBytes } from '../state/size.js';
import { ProgressBar } from '../ui/ProgressBar.jsx';
import { ShimmerText } from '../ui/ShimmerText.jsx';
import { colors } from '../ui/colors.js';
import { Text, View } from '@ps5-react/core';

  var TRACK2 = 416;
  var LABEL = { fontFamily: "Inter-Regular", fontSize: 21, lineHeight: 30 };
  function RowProgress({ id, label, moving, waiting: waiting2, complete, open, detail: detail2 }) {
    const t2 = useT();
    const progress = useProgress(id);
    const { written = 0, total = null, bytesPerSecond = 0 } = progress ?? {};
    const pct = complete || open ? 100 : (total ? Math.min(100, (written / total) * 100) : 0);
    const pctText = total || complete ? `${pct.toFixed(1)}%` : "";
    const spd = moving && bytesPerSecond > 0 ? `${formatBytes(bytesPerSecond)}/s` : "";
    const left = moving && total && bytesPerSecond ? formatTimeLeft((total - written) / bytesPerSecond) : "";
    const size = detail2 ?? (complete ? formatBytes(total || written) : total ? t2("download.status.progress", { done: formatBytes(written), total: formatBytes(total) }) : written ? t2("download.soFar", { size: formatBytes(written) }) : "");
    return /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 10 }, children: [
      /* @__PURE__ */ (0, jsxs)(View, { style: { flexDirection: "row", alignItems: "center", gap: 14 }, children: [
        /* @__PURE__ */ (0, jsx)(ProgressBar, { fraction: complete || open ? 1 : fractionOf(progress), width: TRACK2 - 74, active: (moving && !open) || complete }),
        pctText ? /* @__PURE__ */ (0, jsx)(Text, { style: { width: 64, textAlign: "end", fontFamily: "JetBrainsMono-Regular", fontSize: 19, fontWeight: 700, color: complete ? "#34d399" : "#7dd3fc" }, children: pctText }) : null
      ] }),
      /* @__PURE__ */ (0, jsxs)(View, { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, children: [
        waiting2 ? /* @__PURE__ */ (0, jsx)(View, { style: { flex: 1 }, children: /* @__PURE__ */ (0, jsx)(ShimmerText, { textStyle: LABEL, background: colors.surface, children: label }) }) : /* @__PURE__ */ (0, jsxs)(View, { style: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10 }, children: [
          moving ? /* @__PURE__ */ (0, jsx)(View, { style: { width: 9, height: 9, borderRadius: 5, backgroundColor: "#38bdf8" } }) : null,
          /* @__PURE__ */ (0, jsxs)(Text, { style: { flex: 1, fontFamily: "Inter-Regular", fontSize: 21, color: "#f8fafc", numberOfLines: 1, ellipsizeMode: "tail", lineHeight: 28 }, children: [
            fitBytes(label, SPAN_MAX),
            spd ? fitBytes(`  \u2022  ${spd}`, SPAN_MAX) : "",
            left ? /* @__PURE__ */ (0, jsx)(Text, { style: { color: "#94a3b8" }, children: fitBytes(`  \u2022  ${left}`, SPAN_MAX) }) : null
          ] })
        ] }),
        /* @__PURE__ */ (0, jsx)(Text, { style: { width: 315, textAlign: "end", fontFamily: "JetBrainsMono-Regular", fontSize: 19, color: "#94a3b8", lineHeight: 28 }, children: size })
      ] })
    ] });
  }

export { RowProgress };
