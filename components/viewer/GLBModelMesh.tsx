"use client";

import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { Box3, Vector3 } from "three";

export function GLBModelMesh({ source }: { source: string }) {
  const { scene } = useGLTF(source);
  const { offset, scale } = useMemo(() => {
    const bounds = new Box3().setFromObject(scene);
    const size = bounds.getSize(new Vector3());

    return {
      offset: bounds.getCenter(new Vector3()).negate(),
      scale: 2 / (Math.max(size.x, size.y, size.z) || 1),
    };
  }, [scene]);

  return (
    <group scale={scale}>
      <group position={offset}>
        <primitive object={scene} />
      </group>
    </group>
  );
}
