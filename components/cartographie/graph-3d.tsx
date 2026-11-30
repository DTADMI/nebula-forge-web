"use client";

import { OrbitControls } from "@react-three/drei/core/OrbitControls";
import { Line } from "@react-three/drei/core/Line";
import { Html } from "@react-three/drei/web/Html";
import { Canvas } from "@react-three/fiber";
import { forwardRef, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import { Starfield } from "@/components/viz3d/starfield";
import { useI18n } from "@/lib/i18n";
import type { Positions, Vec3 } from "@/lib/cartographie/layout";
import type { MapSettings } from "@/lib/cartographie/settings";
import type { ResolvedDocument, ResolvedPerson, ResolvedRelation } from "@/lib/cartographie/schema";

interface Graph3DProps {
  document: ResolvedDocument;
  positions: Positions;
  settings: MapSettings;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

export interface Graph3DHandle {
  /** Capture la scene WebGL en data URL, pour l'export PNG/JPEG. */
  capture: (mime?: string) => string | null;
}

function geometryFor(shape: ResolvedPerson["shape"]) {
  switch (shape) {
    case "square":
      return <boxGeometry args={[1, 1, 1]} />;
    case "diamond":
      return <octahedronGeometry args={[0.85]} />;
    case "hexagon":
      return <cylinderGeometry args={[0.72, 0.72, 0.55, 6]} />;
    default:
      return <sphereGeometry args={[0.62, 24, 24]} />;
  }
}

function Node({
  person,
  position,
  radius,
  selected,
  showLabel,
  onSelect,
}: {
  person: ResolvedPerson;
  position: Vec3;
  radius: number;
  selected: boolean;
  showLabel: boolean;
  onSelect: (id: string) => void;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <group position={[position.x, position.y, position.z]}>
      <mesh
        scale={radius}
        onClick={(event) => {
          event.stopPropagation();
          onSelect(person.id);
        }}
        onPointerOver={(event) => {
          event.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
      >
        {geometryFor(person.shape)}
        <meshStandardMaterial
          color={person.color}
          emissive={selected ? "#ffffff" : person.color}
          emissiveIntensity={selected ? 0.9 : hovered ? 0.45 : 0.18}
          roughness={0.35}
          metalness={0.15}
        />
      </mesh>
      {selected ? (
        <mesh scale={radius * 1.45}>
          <sphereGeometry args={[0.62, 18, 18]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.12} depthWrite={false} />
        </mesh>
      ) : null}
      {showLabel ? (
        <Html
          position={[0, radius * 1.6 + 0.5, 0]}
          center
          distanceFactor={420}
          style={{pointerEvents: "none"}}
        >
          <span className="whitespace-nowrap rounded bg-black/60 px-1.5 py-0.5 text-[11px] text-white/90">
            {person.name}
          </span>
        </Html>
      ) : null}
    </group>
  );
}

function Edge({
  relation,
  from,
  to,
}: {
  relation: ResolvedRelation;
  from: Vec3;
  to: Vec3;
}) {
  const points = useMemo(
    () => [new THREE.Vector3(from.x, from.y, from.z), new THREE.Vector3(to.x, to.y, to.z)],
    [from, to],
  );
  return (
    <Line
      points={points}
      color={relation.color}
      lineWidth={Math.max(1, relation.weight)}
      dashed={relation.lineStyle === "dashed"}
      dashSize={6}
      gapSize={4}
      transparent
      opacity={0.55}
    />
  );
}

function Scene({
  document,
  positions,
  settings,
  selectedId,
  onSelect,
}: Graph3DProps) {
  const radius = 0.28 + settings.nodeSize / 70;
  return (
    <>
      <ambientLight intensity={0.65} />
      <pointLight position={[300, 240, 320]} intensity={1.3} />
      <pointLight position={[-260, -180, -240]} intensity={0.6} color="#a78bfa" />
      <Starfield />
      {document.relations.map((relation, index) => {
        const from = positions[relation.from];
        const to = positions[relation.to];
        if (!from || !to) return null;
        return (
          <Edge
            key={`${relation.from}-${relation.to}-${index}`}
            relation={relation}
            from={from}
            to={to}
          />
        );
      })}
      {document.people.map((person) => {
        const position = positions[person.id];
        if (!position) return null;
        return (
          <Node
            key={person.id}
            person={person}
            position={position}
            radius={radius}
            selected={selectedId === person.id}
            showLabel={settings.showLabels}
            onSelect={onSelect}
          />
        );
      })}
    </>
  );
}

export const Graph3D = forwardRef<Graph3DHandle, Graph3DProps>(function Graph3D(
  { document, positions, settings, selectedId, onSelect },
  ref,
) {
  const { t } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useImperativeHandle(
    ref,
    () => ({
      capture: (mime = "image/png") => canvasRef.current?.toDataURL(mime) ?? null,
    }),
    [],
  );

  return (
    <div className="relative h-full min-h-[260px] w-full overflow-hidden rounded-xl border border-border bg-[#05060f]">
      <Canvas
        camera={{position: [0, 0, 480], fov: 50, near: 1, far: 4000}}
        gl={{antialias: true, preserveDrawingBuffer: true}}
        dpr={[1, 1.5]}
        onCreated={({gl}) => {
          canvasRef.current = gl.domElement;
        }}
        onPointerMissed={() => onSelect(null)}
      >
        <color attach="background" args={["#05060f"]} />
        <Scene
          document={document}
          positions={positions}
          settings={settings}
          selectedId={selectedId}
          onSelect={onSelect}
        />
        <OrbitControls
          enableDamping
          dampingFactor={0.08}
          autoRotate={settings.autoRotate}
          autoRotateSpeed={0.65}
          minDistance={80}
          maxDistance={1800}
        />
      </Canvas>
      <p className="pointer-events-none absolute bottom-2 left-2 text-[11px] text-white/55">
        {t("cartographie.hint3d")}
      </p>
    </div>
  );
});
