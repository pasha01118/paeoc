"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { cloudDraftsEnabled } from "../firebase/config";
import { mountPAEOC } from "../legacy/runtime";
import { shell } from "./shell";

const CloudDrafts = dynamic(() => import("../firebase/CloudDrafts"), { ssr: false });

export default function Dashboard() {
  const [showDrafts, setShowDrafts] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const container = root.current;
    if (!container) return;
    // The retained demo owns this DOM subtree and its event attributes.
    container.innerHTML = shell;
    const unmount = mountPAEOC();
    function openDrafts(event: MouseEvent) {
      if (cloudDraftsEnabled && event.target instanceof Element && event.target.closest("#openCloudDrafts")) {
        setShowDrafts(true);
      }
    }
    container.addEventListener("click", openDrafts);
    return () => {
      container.removeEventListener("click", openDrafts);
      unmount();
      container.replaceChildren();
    };
  }, []);
  return (
    <>
      <div ref={root} />
      {showDrafts && <CloudDrafts close={() => setShowDrafts(false)} />}
      <noscript>
        Enable JavaScript to use the simulated PAEOC dashboard.
      </noscript>
    </>
  );
}
