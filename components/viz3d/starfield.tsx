"use client";

import { useMemo } from "react";

import { createRng } from "@/lib/cartographie/layout";

/**
 * Fond de galaxie partage par les scenes 3D.
 *
 * Les etoiles sont placees par un PRNG deterministe : deux rendus du meme document
 * donnent le meme ciel, donc une capture d'ecran reste comparable.
 */
export function Starfield({ count = 1400 }: { count?: number }) {
  const positions = useMemo(() => {
    const rng = createRng(20261130);
    const array = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      const radius = 800 + rng() * 1000;
      const theta = rng() * Math.PI * 2;
      const phi = Math.acos(2 * rng() - 1);
      array[index * 3] = radius * Math.sin(phi) * Math.cos(theta);
      array[index * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      array[index * 3 + 2] = radius * Math.cos(phi);
    }
    return array;
  }, [count]);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#93c5fd"
        size={1.6}
        sizeAttenuation
        transparent
        opacity={0.7}
        depthWrite={false}
      />
    </points>
  );
}
