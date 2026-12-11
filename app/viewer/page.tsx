"use client";

import { useEffect, useRef, useState } from "react";
import { WebcamGesturePanel } from "@/components/gestures/WebcamGesturePanel";
import { ControlPanel } from "@/components/ui/ControlPanel";
import { ViewerCanvas } from "@/components/viewer/ViewerCanvas";
import { useViewerStore } from "@/stores/viewer-store";

export default function ViewerPage() {
  const fullscreenTarget = useRef<HTMLDivElement>(null);
  const uploadedUrl = useRef<string | null>(null);
  const [fullscreenError, setFullscreenError] = useState(false);

  useEffect(() => {
    return () => {
      if (!uploadedUrl.current) return;
      URL.revokeObjectURL(uploadedUrl.current);
      uploadedUrl.current = null;
      const viewer = useViewerStore.getState();
      if (viewer.modelUrl?.startsWith("blob:")) {
        const { modelUrl, modelName } = useViewerStore.getInitialState();
        viewer.setModel(modelUrl, modelName);
      }
    };
  }, []);

  function handleFileLoaded(file: File) {
    const previousUrl = uploadedUrl.current;
    const url = URL.createObjectURL(file);
    uploadedUrl.current = url;
    useViewerStore.getState().setModel(url, file.name);
    if (previousUrl) URL.revokeObjectURL(previousUrl);
  }

  async function openFullscreen() {
    const target = fullscreenTarget.current;
    if (!target?.requestFullscreen) {
      setFullscreenError(true);
      return;
    }

    try {
      await target.requestFullscreen();
      setFullscreenError(false);
    } catch {
      setFullscreenError(true);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-4 p-4 md:p-6">
      <h1 className="text-xl font-semibold text-cyan-100 md:text-2xl">3D Viewer</h1>
      <ViewerCanvas fullscreenTarget={fullscreenTarget} />
      {fullscreenError && <p role="alert">Fullscreen is unavailable in this browser or window.</p>}
      <div className="grid gap-4 md:grid-cols-2">
        <ControlPanel onFileLoaded={handleFileLoaded} onFullscreen={openFullscreen} />
        <WebcamGesturePanel />
      </div>
    </main>
  );
}
