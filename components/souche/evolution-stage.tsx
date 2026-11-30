"use client";

import { OrbitControls } from "@react-three/drei/core/OrbitControls";
import { Canvas } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { Starfield } from "@/components/viz3d/starfield";
import { useI18n } from "@/lib/i18n";
import { phenotypeOf, type Individual, type SimulationState } from "@/lib/souche/engine";

interface EvolutionStageProps {
  state: SimulationState;
  selectedId: number | null;
  onSelect: (id: number | null) => void;
}

function hash(value: number): number {
  const raw = Math.sin(value * 12.9898) * 43758.5453;
  return raw - Math.floor(raw);
}

function demeCenter(deme: number, demes: number): { x: number; y: number; z: number } {
  if (demes <= 1) return { x: 0, y: 0, z: 0 };
  const angle = (deme / demes) * Math.PI * 2;
  return {
    x: Math.cos(angle) * 220,
    y: Math.sin(angle) * 220,
    z: (deme % 2 === 0 ? 1 : -1) * 40,
  };
}

function positionOf(individual: Individual, state: SimulationState) {
  const center = demeCenter(individual.deme, state.config.demes);
  const angle = hash(individual.id) * Math.PI * 2;
  const radius = 18 + hash(individual.id + 7) * 60;
  return {
    x: center.x + Math.cos(angle) * radius,
    y: center.y + Math.sin(angle) * radius,
    z: center.z + (hash(individual.id + 13) - 0.5) * 70,
  };
}

function normalizedPhenotype(individual: Individual, state: SimulationState): number {
  const phenotype = phenotypeOf(individual.genotype, state.config);
  const max = Math.max(0.0001, state.config.loci * 2 * state.config.effectSize);
  return Math.min(1, Math.max(0, phenotype / max));
}

function Blobs({
  state,
  onSelect,
}: {
  state: SimulationState;
  onSelect: (id: number | null) => void;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = state.individuals.length;

  const positions = useMemo(
    () => state.individuals.map((individual) => positionOf(individual, state)),
    [state],
  );

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    state.individuals.forEach((individual, index) => {
      const point = positions[index];
      if (!point) return;
      dummy.position.set(point.x, point.y, point.z);
      const phenotype = normalizedPhenotype(individual, state);
      dummy.scale.setScalar(2.4 + phenotype * 3.6);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      color.setHSL(0.52 + phenotype * 0.3, 0.72, 0.55);
      mesh.setColorAt(index, color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [state, positions]);

  if (count === 0) return null;

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, count]}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(event.instanceId ?? null);
      }}
    >
      <sphereGeometry args={[1, 14, 14]} />
      <meshStandardMaterial roughness={0.4} metalness={0.1} />
    </instancedMesh>
  );
}

export function EvolutionStage({ state, selectedId, onSelect }: EvolutionStageProps) {
  const { t } = useI18n();
  const selected = selectedId === null ? null : state.individuals.find((individual) => individual.id === selectedId);
  const selectedPosition = selected ? positionOf(selected, state) : null;

  return (
    <div className="relative h-[320px] w-full overflow-hidden rounded-xl border border-border bg-[#05060f] sm:h-[420px]">
      <Canvas
        camera={{position: [0, 0, 540], fov: 50, near: 1, far: 4000}}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
        dpr={[1, 1.5]}
        onPointerMissed={() => onSelect(null)}
      >
        <color attach="background" args={["#05060f"]} />
        <ambientLight intensity={0.7} />
        <pointLight position={[320, 260, 340]} intensity={1.2} />
        <pointLight position={[-260, -200, -260]} intensity={0.55} color="#a78bfa" />
        <Starfield count={900} />
        <Blobs state={state} onSelect={onSelect} />
        {selectedPosition ? (
          <mesh position={[selectedPosition.x, selectedPosition.y, selectedPosition.z]} scale={8}>
            <sphereGeometry args={[1, 18, 18]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.18} depthWrite={false} />
          </mesh>
        ) : null}
        <OrbitControls enableDamping dampingFactor={0.08} minDistance={100} maxDistance={2000} />
      </Canvas>
      <p className="pointer-events-none absolute bottom-2 left-2 text-[11px] text-white/55">
        {t("souche.lab.hint3d")}
      </p>
    </div>
  );
}
