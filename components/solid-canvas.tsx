"use client";

import { Html, Line, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useMemo } from "react";
import { DoubleSide, Float32BufferAttribute, BufferGeometry } from "three";
import { sectionPolygon } from "@/lib/cross-section";
import { resolveSolid } from "@/lib/resolve-solid";
import type { GeometryItem, SolidDocument, Vec3 } from "@/lib/types";

function toTuple(v: Vec3): [number, number, number] {
  return [v.x, v.y, v.z];
}

function PolyhedronMesh({
  vertices,
  faces,
}: {
  vertices: Record<string, Vec3>;
  faces: string[][];
}) {
  const geometry = useMemo(() => {
    const positions: number[] = [];
    for (const face of faces) {
      const v0 = vertices[face[0]];
      if (!v0) continue;
      for (let i = 1; i < face.length - 1; i++) {
        const v1 = vertices[face[i]];
        const v2 = vertices[face[i + 1]];
        if (!v1 || !v2) continue;
        positions.push(v0.x, v0.y, v0.z, v1.x, v1.y, v1.z, v2.x, v2.y, v2.z);
      }
    }
    const geom = new BufferGeometry();
    geom.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geom.computeVertexNormals();
    return geom;
  }, [vertices, faces]);

  return (
    <mesh geometry={geometry}>
      <meshPhysicalMaterial
        color="#8fd9c8"
        transparent
        opacity={0.34}
        roughness={0.22}
        metalness={0.04}
        thickness={0.5}
        side={DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

function SectionMesh({ points }: { points: Vec3[] }) {
  const geometry = useMemo(() => {
    if (points.length < 3) return null;
    const positions: number[] = [];
    const v0 = points[0];
    for (let i = 1; i < points.length - 1; i++) {
      const v1 = points[i];
      const v2 = points[i + 1];
      positions.push(v0.x, v0.y, v0.z, v1.x, v1.y, v1.z, v2.x, v2.y, v2.z);
    }
    const geom = new BufferGeometry();
    geom.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geom.computeVertexNormals();
    return geom;
  }, [points]);

  if (!geometry) return null;
  return (
    <mesh geometry={geometry}>
      <meshBasicMaterial
        color="#9aa7b2"
        transparent
        opacity={0.48}
        side={DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

function Labels({
  vertices,
  labels,
}: {
  vertices: Record<string, Vec3>;
  labels: string[];
}) {
  return (
    <>
      {labels.map((name) => {
        const v = vertices[name];
        if (!v) return null;
        return (
          <Html
            key={name}
            position={toTuple(v)}
            center
            sprite
            distanceFactor={9}
            style={{ pointerEvents: "none" }}
          >
            <span className="select-none text-[15px] font-bold text-[#4a5560] drop-shadow-[0_1px_0_rgba(255,255,255,0.8)]">
              {name}
            </span>
          </Html>
        );
      })}
    </>
  );
}

export function SolidScene({
  doc,
  showLabels = true,
  autoRotate = false,
  highlightPlanes = true,
}: {
  doc: SolidDocument;
  showLabels?: boolean;
  autoRotate?: boolean;
  highlightPlanes?: boolean;
}) {
  const resolved = useMemo(() => resolveSolid(doc), [doc]);
  const namedLabels = useMemo(() => {
    const extra = doc.constructions.map((c) => c.label);
    const base = resolved.baseLabels;
    return [...base, ...extra];
  }, [doc.constructions, resolved.baseLabels]);

  const visibleItems = doc.elements.filter((el) => el.visible);
  const segments = visibleItems.filter((el): el is Extract<GeometryItem, { type: "segment" }> => el.type === "segment");
  const points = visibleItems.filter((el): el is Extract<GeometryItem, { type: "point" }> => el.type === "point");

  const sections = useMemo(() => {
    if (!highlightPlanes) return [];
    const planes = doc.elements.filter(
      (el): el is Extract<GeometryItem, { type: "plane" }> =>
        el.type === "plane" && el.visible,
    );
    return planes
      .map((plane) => {
        const [a, b, c] = plane.points;
        const pa = resolved.vertices[a];
        const pb = resolved.vertices[b];
        const pc = resolved.vertices[c];
        if (!pa || !pb || !pc) return null;
        return sectionPolygon(
          resolved.vertices,
          resolved.edges,
          pa,
          pb,
          pc,
          resolved.vertices,
        );
      })
      .filter((s) => s !== null);
  }, [highlightPlanes, doc.elements, resolved]);

  return (
    <>
      <color attach="background" args={["#eef3f4"]} />
      <ambientLight intensity={0.95} />
      <hemisphereLight args={["#ffffff", "#c5d5d8", 0.55]} />
      <directionalLight position={[6, 8, 4]} intensity={0.85} />
      <group>
        <PolyhedronMesh vertices={resolved.vertices} faces={resolved.faces} />
        {resolved.edges.map(([a, b]) => {
          const va = resolved.vertices[a];
          const vb = resolved.vertices[b];
          if (!va || !vb) return null;
          return (
            <Line
              key={`${a}-${b}`}
              points={[toTuple(va), toTuple(vb)]}
              color="#5aa394"
              lineWidth={1.6}
            />
          );
        })}
        {segments.map((seg) => {
          const va = resolved.vertices[seg.a];
          const vb = resolved.vertices[seg.b];
          if (!va || !vb) return null;
          return (
            <Line
              key={seg.id}
              points={[toTuple(va), toTuple(vb)]}
              color="#e25b5b"
              lineWidth={3.2}
            />
          );
        })}
        {sections.map((section, i) => (
          <SectionMesh key={`sec-${i}`} points={section.points3} />
        ))}
        {points.map((pt) => {
          const v = resolved.vertices[pt.label];
          if (!v) return null;
          return (
            <mesh key={pt.id} position={toTuple(v)}>
              <sphereGeometry args={[0.08, 18, 18]} />
              <meshStandardMaterial color="#7b67f0" />
            </mesh>
          );
        })}
        {showLabels ? (
          <Labels vertices={resolved.vertices} labels={namedLabels} />
        ) : null}
      </group>
      <OrbitControls
        enableDamping
        autoRotate={autoRotate}
        autoRotateSpeed={1.4}
        minDistance={3.2}
        maxDistance={18}
        makeDefault
      />
    </>
  );
}

export function SolidCanvas({
  doc,
  className,
  showLabels = true,
  autoRotate = false,
  highlightPlanes = true,
}: {
  doc: SolidDocument;
  className?: string;
  showLabels?: boolean;
  autoRotate?: boolean;
  highlightPlanes?: boolean;
}) {
  return (
    <div className={className}>
      <Canvas
        camera={{ position: [5.2, 3.6, 6.4], fov: 38 }}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 2]}
        style={{ touchAction: "none" }}
      >
        <SolidScene
          doc={doc}
          showLabels={showLabels}
          autoRotate={autoRotate}
          highlightPlanes={highlightPlanes}
        />
      </Canvas>
    </div>
  );
}
