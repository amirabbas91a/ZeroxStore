import '../assets/Inter-Regular.ttf';
import '../assets/JetBrainsMono-Regular.ttf';
import { jsx, jsxs } from 'react/jsx-runtime';
import { formatDuration, formatSpeed } from './format.js';
import { useActivity, useJobs } from './useQueue.js';
import { useT } from '../i18n/index.js';
import { COMPLETE } from '../state/download-queue.js';
import { inDlSchedule, useDlSettings } from '../state/dl-scheduler.js';
import { downloadQueue, driveName, storageRoots } from '../state/downloads.js';
import { formatBytes } from '../state/size.js';
import { useSpeedLimit } from '../state/speed-limit.js';
import { FocusRing } from '../ui/FocusRing.jsx';
import { colors } from '../ui/colors.js';
import { HAIRLINE } from '../ui/tokens.js';
import { FileSystem, Text, View } from '@ps5-react/core';

  var PANEL_KEY = "downloads:panel";
  function awake() {
    try {
      return downloadQueue().awake;
    } catch {
      return false;
    }
  }
  function Kpi({ label, value, focusKey, onFocus }) {
    return /* @__PURE__ */ (0, jsxs)(
      View,
      {
        focusable: true,
        focusKey,
        onFocus,
        style: (_state) => [
          { gap: 2, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10 },
          _state.focused ? { backgroundColor: colors.surface2 } : null
        ],
        children: [
          /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 16, fontWeight: 600, color: "#64748b", letterSpacing: 1, lineHeight: 22 }, children: label }),
          /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 24, fontWeight: 600, color: "#f8fafc", lineHeight: 32, numberOfLines: 1, ellipsizeMode: "tail" }, children: value }),
          /* @__PURE__ */ (0, jsx)(FocusRing, { round: "md" })
        ]
      }
    );
  }
  function DrivePill({ root: root2 }) {
    const t2 = useT();
    let usage = null;
    try {
      usage = FileSystem.diskUsage(root2);
    } catch {
    }
    const free = usage ? t2("download.free", { size: formatBytes(usage.free) }) : t2("downloads.panel.unavailable");
    return /* @__PURE__ */ (0, jsxs)(View, { style: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, backgroundColor: colors.surface, borderWidth: 1, borderColor: HAIRLINE }, children: [
      /* @__PURE__ */ (0, jsx)(View, { style: { height: 8, width: 8, borderRadius: 4, backgroundColor: colors.accent } }),
      /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, fontWeight: 600, color: "#f8fafc", numberOfLines: 1 }, children: driveName(root2) }),
      /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, color: "#64748b", numberOfLines: 1 }, children: free })
    ] });
  }
  function SummaryPanel({ error: error2, onFocus }) {
    const t2 = useT();
    const { active: active2, speed, left, connections, peak } = useActivity();
    const { jobs } = useJobs();
    const limit = useSpeedLimit();
    const sched = useDlSettings();
    if (error2) return null;
    const pausedCnt = jobs.filter((j) => ["paused", "failed", "awaiting-browser"].includes(j.state)).length;
    const doneCnt = jobs.filter((j) => COMPLETE.includes(j.state)).length;
    const totalSaved = jobs.reduce((sum, j) => sum + (j.written || 0), 0);
    const connState = active2 ? "Downloading" : sched.dlScheduleOn && !inDlSchedule() ? "Scheduled" : "Ready";
    const cardStyle = { gap: 4, borderRadius: 14, paddingHorizontal: 18, paddingVertical: 12, backgroundColor: "#101a30e6", borderWidth: 1, borderColor: "#ffffff24", backgroundGradient: { type: "linear", angle: 160, stops: [{ color: "#ffffff16", offset: 0 }, { color: "#38bdf808", offset: 0.7 }] } };
    const pill = (lbl, val, accentCol = "#f8fafc") => /* @__PURE__ */ (0, jsxs)(View, { style: cardStyle, children: [
      /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 16, fontWeight: 600, color: "#94a3b8", letterSpacing: 0.8 }, children: lbl }),
      /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "JetBrainsMono-Regular", fontSize: 22, fontWeight: 700, color: accentCol }, children: val })
    ] });
    return /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 12, paddingHorizontal: 56, paddingBottom: 16 }, children: [
      /* @__PURE__ */ (0, jsxs)(View, { style: { flexDirection: "row", alignItems: "center", gap: 12 }, children: [
        /* @__PURE__ */ (0, jsx)(Kpi, { label: "SPEED", value: active2 ? formatSpeed(speed) : t2("downloads.panel.idle"), focusKey: PANEL_KEY, onFocus }),
        pill("ACTIVE / PAUSED / DONE", `${active2}  /  ${pausedCnt}  /  ${doneCnt}`, "#7dd3fc"),
        pill("SAVED VOLUME", totalSaved ? formatBytes(totalSaved) : "0 B", "#34d399"),
        pill("ETA", active2 && speed && left ? formatDuration(left / speed) : "\u2014", "#f8fafc"),
        pill("PEAK / CONN", `${peak ? formatSpeed(peak) : "\u2014"} (${connections})`, "#cbd5e1"),
        pill("PERSISTENCE", `${connState} \u2022 Protected`, "#34d399"),
        /* @__PURE__ */ (0, jsx)(View, { style: { flex: 1 } }),
        storageRoots().map((root2) => /* @__PURE__ */ (0, jsx)(DrivePill, { root: root2 }, root2))
      ] }),
      sched.dlScheduleOn ? /* @__PURE__ */ (0, jsxs)(View, { style: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, backgroundColor: "#0e172be0", borderWidth: 1, borderColor: "#38bdf844" }, children: [
        /* @__PURE__ */ (0, jsx)(View, { style: { width: 8, height: 8, borderRadius: 4, backgroundColor: inDlSchedule() ? "#34d399" : "#fbbf24" } }),
        /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 17, color: "#cbd5e1" }, children: `IDM Scheduler Active: ${String(sched.dlStartHour).padStart(2, "0")}:00 \u2192 ${String(sched.dlStopHour).padStart(2, "0")}:00  \u2022  Max Retries: ${sched.dlMaxRetries === 99 ? "Unlimited" : sched.dlMaxRetries}  \u2022  Speed Cap: ${limit ? limit + " MB/s" : "Unlimited"}` })
      ] }) : null
    ] });
  }

export { PANEL_KEY, SummaryPanel };
