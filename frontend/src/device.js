import { useSyncExternalStore } from "react";

// Narrow screens get the phone app. Everything else gets the website.
const query = window.matchMedia("(max-width: 767px)");
const subscribe = (changed) => {
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};

export const useIsPhone = () => useSyncExternalStore(subscribe, () => query.matches);
