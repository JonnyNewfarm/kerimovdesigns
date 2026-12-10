import { useSyncExternalStore } from "react";

let ready = false;
let leaving = false;

const listeners = new Set<() => void>();

export function setSceneRevealReady(value: boolean) {
  if (ready === value) return;

  ready = value;

  listeners.forEach((listener) => listener());
}

export function setSceneRevealLeaving(value: boolean) {
  leaving = value;
}

export function getSceneRevealLeaving() {
  return leaving;
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function useSceneRevealReady() {
  return useSyncExternalStore(
    subscribe,
    () => ready,
    () => false,
  );
}