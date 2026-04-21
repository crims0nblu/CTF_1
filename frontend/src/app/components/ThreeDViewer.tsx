import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Button } from "./ui/button";
import { Alert, AlertDescription } from "./ui/alert";
import { RotateCw, ZoomIn, ZoomOut, Maximize2, Grid3x3, AlertCircle } from "lucide-react";

interface ThreeDViewerProps {
  className?: string;
  showControls?: boolean;
  autoRotate?: boolean;
  modelUrl?: string;
  modelType?: "cube" | "sphere" | "torus" | "cylinder" | "shoe" | "gadget";
}

const ThreeDViewer = ({
  className = "",
  showControls = true,
  autoRotate = false,
  modelUrl,
  modelType = "torus",
}: ThreeDViewerProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const meshRef = useRef<THREE.Object3D | null>(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(5);
  const animationFrameRef = useRef<number | null>(null);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (!containerRef.current) return;

    setError("");

    const scene = new THREE.Scene();
    scene.background = null;
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      50,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.z = zoom;
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true
    });
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Model Loading
    if (modelUrl) {
      const loader = new GLTFLoader();
      loader.load(
        modelUrl,
        (gltf) => {
          const model = gltf.scene;
          const box = new THREE.Box3().setFromObject(model);
          const center = box.getCenter(new THREE.Vector3());
          model.position.sub(center);

          const size = box.getSize(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z);
          const scale = maxDim > 0 ? 3 / maxDim : 1;
          model.scale.setScalar(scale);

          scene.add(model);
          meshRef.current = model;
        },
        undefined,
        (error: unknown) => {
          console.error("Error loading GLTF model:", error);
          const errorMsg = modelUrl.includes("/") && !modelUrl.startsWith("http")
            ? "Local file paths not supported. Please upload files to cloud storage (Cloudinary) first."
            : `Failed to load model: ${error instanceof Error ? error.message : String(error)}`;
          setError(errorMsg);
          
          // Load fallback shape
          createFallbackShape(scene, modelType);
        }
      );
    } else {
      // No modelUrl provided, use fallback
      createFallbackShape(scene, modelType);
    }

    // Create fallback shape
    function createFallbackShape(scene: THREE.Scene, type: string) {
      let geometry: THREE.BufferGeometry;
      switch (type) {
        case "cube":
          geometry = new THREE.BoxGeometry(2, 2, 2);
          break;
        case "sphere":
          geometry = new THREE.SphereGeometry(1.5, 32, 32);
          break;
        case "shoe":
          geometry = new THREE.BoxGeometry(2, 1, 3);
          break;
        case "gadget":
          geometry = new THREE.CylinderGeometry(1, 1, 2, 32);
          break;
        default:
          geometry = new THREE.TorusGeometry(1.2, 0.5, 16, 100);
      }

      const material = new THREE.MeshStandardMaterial({
        color: 0x6366f1,
        metalness: 0.7,
        roughness: 0.2,
        emissive: 0x8b5cf6,
        emissiveIntensity: 0.2,
      });

      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);
      meshRef.current = mesh;
    }

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight1.position.set(5, 5, 5);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x8b5cf6, 0.4);
    dirLight2.position.set(-5, -5, -5);
    scene.add(dirLight2);

    // Animation
    const animate = () => {
      animationFrameRef.current = requestAnimationFrame(animate);

      if (meshRef.current) {
        if (autoRotate) {
          meshRef.current.rotation.y += 0.005;
          meshRef.current.rotation.x += 0.002;
        } else {
          meshRef.current.rotation.y = rotation.y;
          meshRef.current.rotation.x = rotation.x;
        }
      }
      renderer.render(scene, camera);
    };
    animate();

    // Resize handler
    const handleResize = () => {
      if (!containerRef.current || !camera || !renderer) return;
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener("resize", handleResize);

    // Mouse drag
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };

    const handleMouseDown = (e: MouseEvent) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || autoRotate) return;
      const deltaX = e.clientX - previousMousePosition.x;
      const deltaY = e.clientY - previousMousePosition.y;
      setRotation((prev) => ({
        x: prev.x + deltaY * 0.01,
        y: prev.y + deltaX * 0.01,
      }));
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = () => { isDragging = false; };

    renderer.domElement.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    // Cleanup
    return () => {
      window.removeEventListener("resize", handleResize);
      renderer.domElement.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);

      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [modelUrl, modelType, autoRotate]);

  const handleZoomIn = () => {
    const newZoom = Math.max(2, zoom - 1);
    setZoom(newZoom);
    if (cameraRef.current) cameraRef.current.position.z = newZoom;
  };

  const handleZoomOut = () => {
    const newZoom = Math.min(15, zoom + 1);
    setZoom(newZoom);
    if (cameraRef.current) cameraRef.current.position.z = newZoom;
  };

  const handleReset = () => {
    setRotation({ x: 0, y: 0 });
    const resetZoom = 5;
    setZoom(resetZoom);
    if (cameraRef.current) cameraRef.current.position.z = resetZoom;
  };

  return (
    <div className={`relative ${className}`}>
      <div
        ref={containerRef}
        className="w-full h-full rounded-xl overflow-hidden bg-gradient-to-br from-muted/20 to-muted/5 backdrop-blur-sm"
        style={{ minHeight: "300px" }}
      />

      {error && (
        <Alert className="absolute top-4 left-4 right-4 max-w-md bg-destructive/10 border-destructive/30">
          <AlertCircle className="h-4 w-4 text-destructive" />
          <AlertDescription className="text-sm text-destructive ml-2">{error}</AlertDescription>
        </Alert>
      )}

      {showControls && (
        <div className="absolute bottom-4 right-4 flex flex-col space-y-2">
          <Button variant="secondary" size="icon" onClick={handleZoomIn} className="bg-card/90 backdrop-blur-sm hover:bg-card shadow-lg">
            <ZoomIn className="w-4 h-4" />
          </Button>
          <Button variant="secondary" size="icon" onClick={handleZoomOut} className="bg-card/90 backdrop-blur-sm hover:bg-card shadow-lg">
            <ZoomOut className="w-4 h-4" />
          </Button>
          <Button variant="secondary" size="icon" onClick={handleReset} className="bg-card/90 backdrop-blur-sm hover:bg-card shadow-lg">
            <RotateCw className="w-4 h-4" />
          </Button>
        </div>
      )}

      {showControls && (
        <div className="absolute top-4 right-4 flex space-x-2">
          <Button variant="secondary" size="sm" className="bg-card/90 backdrop-blur-sm hover:bg-card shadow-lg">
            <Grid3x3 className="w-4 h-4 mr-2" /> Grid
          </Button>
          <Button variant="secondary" size="sm" className="bg-card/90 backdrop-blur-sm hover:bg-card shadow-lg">
            <Maximize2 className="w-4 h-4 mr-2" /> Fullscreen
          </Button>
        </div>
      )}

      <div className="absolute bottom-4 left-4 bg-card/90 backdrop-blur-sm px-3 py-2 rounded-lg shadow-lg text-xs text-muted-foreground">
        <p>Click and drag to rotate • Scroll to zoom</p>
      </div>
    </div>
  );
};

export { ThreeDViewer };