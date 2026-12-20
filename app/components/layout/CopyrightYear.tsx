"use client";

import { useSyncExternalStore } from "react";

const firstDisplayedYear = 2027;

function getYear() {
  return Math.max(firstDisplayedYear, new Date().getFullYear());
}

function getServerYear() {
  return firstDisplayedYear;
}

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
}

export default function CopyrightYear() {
  return useSyncExternalStore(subscribe, getYear, getServerYear);
}
