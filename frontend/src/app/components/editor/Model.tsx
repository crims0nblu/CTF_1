import { useGLTF } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface ModelProps {
  url: string;
  color: string;
  metalness: number;
  roughness: number;
  wireframe: boolean;
  textureUrl?: string | null;
  position: { x: number; y: number; z: number };
  rotation: { x: number; y: number; z: number };
  scale: { x: number; y: number; z: number };
  onMeshSelect?: (name: string) => void;
  selectedMesh?: string | null;
}



export function Model({
  url,
  color,
  metalness,
  roughness,
  wireframe,
  textureUrl,
  position,
  rotation,
  scale,
  onMeshSelect,
  selectedMesh,
}: ModelProps) {
  // useGLTF: loads and caches GLTF/GLB files, returns scene graph + animations
  const { scene } = useGLTF(url);
  const clonedScene = useRef(scene.clone(true));

  // Load texture imperatively (avoids conditional hook calls)
  const [loadedTexture, setLoadedTexture] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    if (!textureUrl) { setLoadedTexture(null); return; }
    const loader = new THREE.TextureLoader();
    loader.load(textureUrl, (t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      setLoadedTexture(t);
    });
  }, [textureUrl]);

  // useEffect: re-runs whenever material props or transforms change
  useEffect(() => {
    clonedScene.current.traverse((obj: any) => {
      if (obj.isMesh && obj.material) {
        obj.material = obj.material.clone();
        obj.material.color.set(color);
        if ("metalness" in obj.material) obj.material.metalness = metalness;
        if ("roughness" in obj.material) obj.material.roughness = roughness;

        // Apply texture — clear it if no texture loaded
        obj.material.map = loadedTexture || null;
        obj.material.wireframe = wireframe;

        if (selectedMesh && obj.name === selectedMesh) {
          obj.material.emissive = new THREE.Color("#6366f1");
          obj.material.emissiveIntensity = 0.4;
        } else {
          obj.material.emissive = new THREE.Color("#000000");
          obj.material.emissiveIntensity = 0;
        }

        obj.material.needsUpdate = true;
      }
    });

    clonedScene.current.position.set(position.x, position.y, position.z);
    clonedScene.current.rotation.set(
      (rotation.x * Math.PI) / 180,
      (rotation.y * Math.PI) / 180,
      (rotation.z * Math.PI) / 180
    );
    clonedScene.current.scale.set(scale.x, scale.y, scale.z);

  }, [color, metalness, roughness, wireframe, selectedMesh, loadedTexture, position.x, position.y, position.z, rotation.x, rotation.y, rotation.z, scale.x, scale.y, scale.z]);

  // onClick: captures which mesh was clicked and reports it up to the editor
  const handleClick = (e: any) => {
    e.stopPropagation(); // Prevent OrbitControls from consuming the click
    if (onMeshSelect && e.object?.name) {
      onMeshSelect(e.object.name);
    }
  };

  return <primitive object={clonedScene.current} onClick={handleClick} />;
}
