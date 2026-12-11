"use client";

import { useEffect, useRef } from "react";
import { mountPAEOC } from "../legacy/runtime";
import { shell } from "./shell";

export default function Dashboard() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const container = root.current;
    if (!container) return;
    // The retained demo owns this DOM subtree and its event attributes.
    container.innerHTML = shell;
    const unmount = mountPAEOC();
    return () => {
      unmount();
      container.replaceChildren();
    };
  }, []);
  return (
    <>
      <div ref={root} />
      <noscript>
        Enable JavaScript to use the simulated PAEOC dashboard.
      </noscript>
    </>
  );
}
