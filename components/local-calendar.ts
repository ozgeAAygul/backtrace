"use client";

import { useEffect, useState } from "react";
import { daysUntil, ALERT_WITHIN_DAYS } from "@/lib/exams";

export type Entry = {
  id: string;
  title: string;
  date: string;
  course: string;
  kind: "EXAM" | "ASSIGNMENT";
};
const key = "backtrace.calendar.v1";
export function parse(raw: string | null): Entry[] {
  const list = JSON.parse(raw ?? "[]");
  if (!Array.isArray(list) || !list.every(e => e &&
    typeof e.id === "string" && typeof e.title === "string" &&
    typeof e.course === "string" && typeof e.date === "string" &&
    /^\d{4}-\d\d-\d\dT09:00:00$/.test(e.date) && Number.isFinite(Date.parse(e.date)) &&
    (e.kind === "EXAM" || e.kind === "ASSIGNMENT"))) throw Error("Invalid calendar");
  return list.sort((a: Entry,b: Entry) => a.date.localeCompare(b.date));
}
export function upcoming(rows: Entry[], now = new Date()) {
  const next = rows.filter(e => daysUntil(e.date, now) >= 0);
  const alarm = next.find(e => e.kind === "EXAM" && daysUntil(e.date, now) <= ALERT_WITHIN_DAYS);
  return { next: next.slice(0,3), alarm };
}
function read() { return parse(localStorage.getItem(key)); }
export function useCalendar() {
  const [rows,setRows] = useState<Entry[]>([]);
  const [ready,setReady] = useState(false);
  const [error,setError] = useState("");
  useEffect(() => {
    function refresh() {
      try { setRows(read()); setReady(true); setError(""); }
      catch { setError("Cannot read the calendar. Check browser storage."); setReady(false); }
    }
    refresh();
    window.addEventListener("storage",refresh);
    window.addEventListener("focus",refresh);
    const timer = window.setInterval(refresh,60000);
    return () => {
      window.removeEventListener("storage",refresh);
      window.removeEventListener("focus",refresh);
      clearInterval(timer);
    };
  },[]);
  function save(id:string, value?: Entry) {
    try {
      const updated = read().filter(e => e.id !== id);
      if (value) updated.push(value);
      const raw = JSON.stringify(updated);
      const sorted = parse(raw);
      localStorage.setItem(key,raw);
      setRows(sorted); setError(""); return true;
    } catch { setError("Could not save changes on this device."); return false; }
  }
  return {rows,ready,error,save};
}
