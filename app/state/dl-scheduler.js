import { useEffect, useState } from 'react';
import { loadList, saveList } from './saved.js';

var SETTINGS = "settings.json";
var dlSchedListeners = /* @__PURE__ */ new Set();
var queuePumpHooks = /* @__PURE__ */ new Set();

function getDlSettings() {
  const s = loadList(SETTINGS, "settings");
  return {
    dlScheduleOn: Boolean(s.dlScheduleOn),
    dlStartHour: Number.isInteger(s.dlStartHour) ? s.dlStartHour : 2,
    dlStopHour: Number.isInteger(s.dlStopHour) ? s.dlStopHour : 7,
    dlMaxRetries: Number.isInteger(s.dlMaxRetries) ? s.dlMaxRetries : 5
  };
}

function setDlSettings(patch) {
  const cur = loadList(SETTINGS, "settings");
  saveList(SETTINGS, "settings", { ...cur, ...patch });
  const next = getDlSettings();
  for (const fn of dlSchedListeners) fn(next);
  for (const hook of queuePumpHooks) {
    try { hook(next); } catch {}
  }
}

function useDlSettings() {
  const [val, setVal] = (0, useState)(getDlSettings);
  (0, useEffect)(() => {
    dlSchedListeners.add(setVal);
    return () => { dlSchedListeners.delete(setVal); };
  }, []);
  return val;
}

function onDlScheduleChange(fn) {
  queuePumpHooks.add(fn);
  return () => queuePumpHooks.delete(fn);
}

function inDlSchedule() {
  const s = getDlSettings();
  if (!s.dlScheduleOn || s.dlStartHour === s.dlStopHour) return true;
  const h = new Date().getHours();
  return s.dlStartHour < s.dlStopHour ? (h >= s.dlStartHour && h < s.dlStopHour) : (h >= s.dlStartHour || h < s.dlStopHour);
}

export { getDlSettings, setDlSettings, useDlSettings, onDlScheduleChange, inDlSchedule };
