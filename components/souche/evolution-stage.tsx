"use client";

import { OrbitControls } from "@react-three/drei/core/OrbitControls";
import { Canvas } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { Starfield } from "@/components/viz3d/starfield";
import { useI18n } from "@/lib/i18n";
import { phenotypeOf, type SimulationState } from "@/lib/souche/engine";
import {
  demeCenter,
  positionOf,
  stageBlobs,
  type StageBlob,
  type StageDisplay,
} from "@/lib/souche/stage-display";

function Blobs({
  blobs,
  onSelect,
}: {
  blobs: StageBlob[];
  onSelect: (id: number | null) => void;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    blobs.forEach((blob, index) => {
      dummy.position.set(blob.position.x, blob.position.y, blob.position.z);
      dummy.scale.setScalar(blob.size);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      color.setHSL(blob.hue, 0.72, 0.55);
      mesh.setColorAt(index, color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [blobs]);

  if (blobs.length === 0) return null;

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, blobs.length]}
      onClick={(event) => {
        event.stopPropagation();
        const index = event.instanceId ?? -1;
        onSelect(blobs[index]?.id ?? null);
      }}
    >
      <sphereGeometry args={[1, 14, 14]} />
      <meshStandardMaterial roughness={0.4} metalness={0.1} />
    </instancedMesh>
  );
}

interface EvolutionStageProps {
  state: SimulationState;
  display: StageDisplay;
  selectedId: number | null;
  onSelect: (id: number | null) => void;
}

export function EvolutionStage({ state, display, selectedId, onSelect }: EvolutionStageProps) {
  const { t } = useI18n();
  const { blobs } = useMemo(() => stageBlobs(state, display), [state, display]);
  const selected = selectedId === null ? null : state.individuals.find((one) => one.id === selectedId);
  const selectedPosition = selected ? positionOf(selected, state) : null;

  return (
    <div className="relative h-[320px] w-full overflow-hidden rounded-xl border border-border bg-[#05060f] sm:h-[420px]">
      <Canvas
        camera={{ position: [0, 0, 540], fov: 50, near: 1, far: 4000 }}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
        dpr={[1, 1.5]}
        onPointerMissed={() => onSelect(null)}
      >
        <color attach="background" args={["#05060f"]} />
        <ambientLight intensity={0.7} />
        <pointLight position={[320, 260, 340]} intensity={1.2} />
        <pointLight position={[-260, -200, -260]} intensity={0.55} color="#a78bfa" />
        <Starfield count={900} />
        <Blobs blobs={blobs} onSelect={onSelect} />
        {selectedPosition ? (
          <mesh position={[selectedPosition.x, selectedPosition.y, selectedPosition.z]} scale={8}>
            <sphereGeometry args={[1, 18, 18]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.18} depthWrite={false} />
          </mesh>
        ) : null}
        <OrbitControls enableDamping dampingFactor={0.08} minDistance={100} maxDistance={2000} />
      </Canvas>
      <p className="pointer-events-none absolute bottom-2 left-2 text-[11px] text-white/55">
        {display.mode === "demes" ? t("souche.lab.aggregateHint") : t("souche.lab.hint3d")}
      </p>
    </div>
  );
}
