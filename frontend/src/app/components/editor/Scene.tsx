import { Canvas } from "@react-three/fiber";
// OrbitControls: mouse-drag to rotate/pan/zoom the camera
// TransformControls: gizmo arrows for move/rotate/scale on selected object
// Grid: reference ground plane
// Environment: IBL (image-based lighting) for realistic reflections
// ContactShadows: soft shadow beneath the model
import {
  OrbitControls,
  Grid,
  Environment,
  ContactShadows,
  GizmoHelper,
  GizmoViewport,
  Stats,
} from "@react-three/drei";
import { Suspense, useRef } from "react";
import { Model } from "./Model";

interface SceneProps {
  modelUrl: string | null;
  textureUrl?: string | null;
  color: string;
  metalness: number;
  roughness: number;
  wireframe: boolean;
  showGrid: boolean;
  showStats: boolean;
  position: { x: number; y: number; z: number };
  rotation: { x: number; y: number; z: number };
  scale: { x: number; y: number; z: number };
  onMeshSelect?: (name: string) => void;
  selectedMesh?: string | null;
}

// LoadingFallback: shown via Suspense while GLTF is being parsed
function LoadingFallback() {
  return (
    <mesh>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#6366f1" wireframe />
    </mesh>
  );
}

// EmptyState: shown when no model is loaded yet
function EmptyState() {
  return (
    <group>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[1.5, 1.5, 1.5]} />
        <meshStandardMaterial color="#1e1b4b" wireframe opacity={0.5} transparent />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[1.49, 1.49, 1.49]} />
        <meshStandardMaterial color="#4f46e5" opacity={0.1} transparent />
      </mesh>
    </group>
  );
}

export function Scene({
  modelUrl,
  textureUrl,
  color,
  metalness,
  roughness,
  wireframe,
  showGrid,
  showStats,
  position,
  rotation,
  scale,
  onMeshSelect,
  selectedMesh,
}: SceneProps) {
  const orbitRef = useRef<any>(null);

  return (
    // Canvas: creates the WebGL context and starts the render loop
    // shadows: enables shadow maps on all shadow-casting lights
    // camera: sets initial FOV and position
    <Canvas
      shadows
      camera={{ position: [4, 3, 6], fov: 45, near: 0.1, far: 1000 }}
      gl={{ preserveDrawingBuffer: true }} // Required for screenshot/export
      style={{ background: "transparent" }}
    >
      {/* Ambient: fills scene with flat light, no direction — prevents pitch black shadows */}
      <ambientLight intensity={0.4} />

      {/* DirectionalLight: sun-like light with shadows enabled */}
      <directionalLight
        castShadow
        position={[5, 8, 5]}
        intensity={1.2}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={50}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />

      {/* Fill light from opposite side — softens harsh shadows */}
      <directionalLight position={[-3, 4, -5]} intensity={0.4} />

      {/* Environment: loads an HDR environment map for reflections and IBL */}
      <Environment preset="studio" />

      {/* Suspense: shows LoadingFallback while the GLTF file is being fetched and parsed */}
      <Suspense fallback={<LoadingFallback />}>
        {modelUrl ? (
          <Model
            url={modelUrl}
            textureUrl={textureUrl}
            color={color}
            metalness={metalness}
            roughness={roughness}
            wireframe={wireframe}
            position={position}
            rotation={rotation}
            scale={scale}
            onMeshSelect={onMeshSelect}
            selectedMesh={selectedMesh}
          />
        ) : (
          <EmptyState />
        )}
      </Suspense>

      {/* ContactShadows: baked shadow blob under the model — cheaper than real-time shadows */}
      <ContactShadows
        position={[0, -0.01, 0]}
        opacity={0.4}
        scale={10}
        blur={2}
        far={4}
      />

      {/* Grid: visual ground reference plane */}
      {showGrid && (
        <Grid
          position={[0, -0.01, 0]}
          args={[20, 20]}
          cellSize={0.5}
          cellThickness={0.5}
          cellColor="#6366f1"
          sectionSize={2}
          sectionThickness={1}
          sectionColor="#4f46e5"
          fadeDistance={25}
          fadeStrength={1}
          followCamera={false}
          infiniteGrid
        />
      )}

      {/* OrbitControls: mouse left=rotate, right=pan, wheel=zoom */}
      <OrbitControls
        ref={orbitRef}
        makeDefault
        enableDamping
        dampingFactor={0.05}
        minDistance={0.5}
        maxDistance={50}
      />

      {/* GizmoHelper: orientation cube in corner showing camera direction */}
      <GizmoHelper alignment="bottom-right" margin={[60, 60]}>
        <GizmoViewport
          axisColors={["#ef4444", "#22c55e", "#3b82f6"]}
          labelColor="white"
        />
      </GizmoHelper>

      {/* Stats: FPS/memory counter — only in dev mode */}
      {showStats && <Stats />}
    </Canvas>
  );
}
