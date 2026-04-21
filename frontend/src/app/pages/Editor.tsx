import { Scene } from "../components/editor/Scene";
import { useState, useCallback, useRef } from "react";
import projectService from "../../services/projectService";
import fileService from "../../services/fileService";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Slider } from "../components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { ScrollArea } from "../components/ui/scroll-area";
import { Separator } from "../components/ui/separator";
import { Switch } from "../components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import {
  Upload,
  Download,
  Share2,
  GitBranch,
  Layers,
  Paintbrush,
  Box,
  Cylinder,
  Grid3x3,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Undo,
  Redo,
  Settings,
  Play,
  Move,
  RotateCcw,
  Maximize2,
  Grid,
  BarChart2,
  MousePointer,
  Trash2,
  FolderOpen,
} from "lucide-react";

// GLTFExporter: Three.js utility that serializes a scene/object back to .glb binary
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";

// -----------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------
type TransformMode = "translate" | "rotate" | "scale";

interface MaterialPreset {
  name: string;
  color: string;
  metalness: number;
  roughness: number;
  gradient: string;
}

const MATERIAL_PRESETS: MaterialPreset[] = [
  { name: "Metal", color: "#aaaaaa", metalness: 0.9, roughness: 0.1, gradient: "from-gray-400 to-gray-600" },
  { name: "Plastic", color: "#3b82f6", metalness: 0.0, roughness: 0.6, gradient: "from-blue-400 to-blue-600" },
  { name: "Glass", color: "#a5f3fc", metalness: 0.0, roughness: 0.0, gradient: "from-cyan-200 to-cyan-400" },
  { name: "Wood", color: "#92400e", metalness: 0.0, roughness: 0.9, gradient: "from-amber-600 to-amber-800" },
  { name: "Gold", color: "#f59e0b", metalness: 1.0, roughness: 0.2, gradient: "from-yellow-400 to-yellow-600" },
  { name: "Rubber", color: "#1f2937", metalness: 0.0, roughness: 1.0, gradient: "from-gray-700 to-gray-900" },
];

// -----------------------------------------------------------------------
// Main Editor Component
// -----------------------------------------------------------------------
export function Editor() {
  // --- File state ---
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("Untitled Design");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // --- Material state ---
  const [color, setColor] = useState<string>("#6366f1");
  const [metalness, setMetalness] = useState<number>(0.3);
  const [roughness, setRoughness] = useState<number>(0.4);
  const [wireframe, setWireframe] = useState<boolean>(false);

  // --- Viewport state ---
  const [transformMode, setTransformMode] = useState<TransformMode>("translate");
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [showStats, setShowStats] = useState<boolean>(false);
  const [selectedMesh, setSelectedMesh] = useState<string | null>(null);

  // Add to your component's state
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);

  // Texture state
  const [textureUrl, setTextureUrl] = useState<string | null>(null);
  const [textureFile, setTextureFile] = useState<File | null>(null);

  // Publish metadata state
  const [description, setDescription] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [tags, setTags] = useState<string>("");
  const [price, setPrice] = useState<number>(0);

  // --- Transform state (XYZ inputs) ---
  const [position, setPosition] = useState({ x: 0, y: 0, z: 0 });
  const [rotation, setRotation] = useState({ x: 0, y: 0, z: 0 });
  const [scale, setScale] = useState({ x: 1, y: 1, z: 1 });

  // --- Remix state ---
  const [remixPercentage, setRemixPercentage] = useState<number>(60);

  const sceneRef = useRef<any>(null);

  // -----------------------------------------------------------------------
  // File Import
  // FileReader API: reads local files as object URLs for Three.js to load
  // -----------------------------------------------------------------------
  const handleFileImport = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Revoke previous URL to free memory
    if (fileUrl) URL.revokeObjectURL(fileUrl);

    // createObjectURL: creates a temporary in-browser URL pointing to the file
    const url = URL.createObjectURL(file);
    setFileUrl(url);
    setSelectedFile(file);
    setFileName(file.name.replace(/\.(glb|gltf)$/i, ""));
  }, [fileUrl]);

const handleSaveProject = async () => {
  if (!selectedFile && !currentProjectId) return alert("Upload a model first!");

  try {
    let finalModelUrl = fileUrl;
    let finalPublicId = "";

    // Upload 3D model if a new file was selected
    if (selectedFile) {
      const uploadedFile = await fileService.uploadFile(selectedFile);
      finalModelUrl = uploadedFile.fileUrl;
      finalPublicId = uploadedFile.publicId;
    }

    // Upload texture image to Cloudinary if a new texture was selected
    let finalTextureUrl = textureUrl;
    if (textureFile) {
      try {
        const uploaded = await fileService.uploadTexture(textureFile);
        finalTextureUrl = uploaded.textureUrl;
        setTextureUrl(finalTextureUrl);
      } catch (e) {
        console.warn("Texture upload failed, saving local preview URL", e);
      }
    }

    const projectPayload = {
      title: fileName || "Untitled Project",
      description: `Draft created on ${new Date().toLocaleDateString()}`,
      modelUrl: finalModelUrl,
      modelPublicId: finalPublicId,
      editorState: {
        color,
        metalness,
        roughness,
        wireframe,
        position,
        rotation,
        scale,
        textureUrl: finalTextureUrl || null,
      },
    };

    let savedProject;
    if (currentProjectId) {
      // UPDATE
      savedProject = await projectService.saveProject(currentProjectId, projectPayload);
    } else {
      // CREATE
      savedProject = await projectService.createProject(projectPayload);
      setCurrentProjectId(savedProject._id);
    }

    alert("Project saved successfully!");
    console.log("Saved Data:", savedProject);
    return savedProject;

  } catch (error: any) {
    console.error("Save error:", error);
    // Log the specific error from the server if available
    const serverMessage = error.response?.data?.message || error.message;
    alert("Failed to save: " + serverMessage);
  }
};

const handlePublishProject = async (metadata?: { description: string; category: string; tags: string; price: number }) => {
  if (!currentProjectId) {
    alert("Save your project as a draft first!");
    return;
  }
  try {
    const tagList = (metadata?.tags || tags).split(",").map((t: string) => t.trim()).filter(Boolean);
    await projectService.publishProject(currentProjectId, {
      description: metadata?.description || description,
      category: metadata?.category || category,
      tags: tagList,
      price: metadata?.price ?? price,
    });
    alert("Project published to the marketplace!");
  } catch (error: any) {
    const msg = error.response?.data?.message || error.message;
    alert("Publish failed: " + msg);
    console.error("Publish failed", error);
  }
};

  // Drag-and-drop import
  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    if (!file.name.match(/\.(glb|gltf)$/i)) {
      alert("Please drop a .GLB or .GLTF file");
      return;
    }
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    const url = URL.createObjectURL(file);
    setFileUrl(url);
    setSelectedFile(file);
    setFileName(file.name.replace(/\.(glb|gltf)$/i, ""));
  }, [fileUrl]);

  // -----------------------------------------------------------------------
  // GLB Export
  // GLTFExporter.parse: traverses scene graph and outputs binary GLB data
  // -----------------------------------------------------------------------
  const handleExportGLB = useCallback(() => {
    if (!sceneRef.current) {
      alert("No model loaded to export");
      return;
    }

    const exporter = new GLTFExporter();

    // parse(scene, onSuccess, onError, options)
    // binary: true → outputs .glb binary format instead of JSON .gltf
    exporter.parse(
      sceneRef.current,
      (result) => {
        const blob = new Blob([result as ArrayBuffer], { type: "model/gltf-binary" });
        const url = URL.createObjectURL(blob);

        // Programmatic download: create a link, click it, then clean up
        const a = document.createElement("a");
        a.href = url;
        a.download = `${fileName}.glb`;
        a.click();
        URL.revokeObjectURL(url);
      },
      (error) => console.error("GLTFExporter error:", error),
      { binary: true }
    );
  }, [fileName]);

  // -----------------------------------------------------------------------
  // Material preset application
  // -----------------------------------------------------------------------
  const applyPreset = (preset: MaterialPreset) => {
    setColor(preset.color);
    setMetalness(preset.metalness);
    setRoughness(preset.roughness);
  };

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------
  return (
    <div className="h-screen flex flex-col bg-background pt-16 overflow-hidden">

      {/* ── Top Toolbar ─────────────────────────────────────────────── */}
      <div className="border-b border-border bg-card/50 backdrop-blur-sm shrink-0">
        <div className="flex items-center justify-between px-4 py-2 gap-2">

          {/* Left: name + status */}
          <div className="flex items-center space-x-2">
            <Input
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              className="w-56 h-9 font-semibold text-sm"
            />
            <Badge variant="outline" className="shrink-0">
              <Circle className="w-2 h-2 mr-1 fill-emerald-500 text-emerald-500" />
              {fileUrl ? "Model Loaded" : "No Model"}
            </Badge>
          </div>

          {/* Center: transform mode toolbar */}
          <div className="flex items-center space-x-1 bg-muted rounded-lg p-1">
            <ToolButton
              icon={MousePointer}
              label="Select"
              active={transformMode === "translate"}
              onClick={() => setTransformMode("translate")}
            />
            <ToolButton
              icon={Move}
              label="Move"
              active={transformMode === "translate"}
              onClick={() => setTransformMode("translate")}
            />
            <ToolButton
              icon={RotateCcw}
              label="Rotate"
              active={transformMode === "rotate"}
              onClick={() => setTransformMode("rotate")}
            />
            <ToolButton
              icon={Maximize2}
              label="Scale"
              active={transformMode === "scale"}
              onClick={() => setTransformMode("scale")}
            />
            <Separator orientation="vertical" className="h-6 mx-1" />
            <ToolButton
              icon={Grid}
              label="Grid"
              active={showGrid}
              onClick={() => setShowGrid(!showGrid)}
            />
            <ToolButton
              icon={BarChart2}
              label="Stats"
              active={showStats}
              onClick={() => setShowStats(!showStats)}
            />
          </div>

          {/* Right: actions */}
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm">
              <Undo className="w-4 h-4 mr-1" /> Undo
            </Button>
            <Button variant="ghost" size="sm">
              <Redo className="w-4 h-4 mr-1" /> Redo
            </Button>
            <Separator orientation="vertical" className="h-6" />
            <Button variant="outline" size="sm" onClick={handleExportGLB}>
              <Download className="w-4 h-4 mr-1" /> Export GLB
            </Button>
            <PublishDialog
              remixPercentage={remixPercentage}
              onPublish={handlePublishProject}
              onSaveDraft={handleSaveProject}
            />
          </div>
        </div>
      </div>

      {/* ── Main Area ───────────────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden">

        {/* ── Left Sidebar ──────────────────────────────────────────── */}
        <div className="w-72 border-r border-border bg-card/30 backdrop-blur-sm flex flex-col shrink-0">
          <Tabs defaultValue="import" className="flex-1 flex flex-col overflow-hidden">
            <TabsList className="w-full rounded-none border-b border-border bg-transparent shrink-0">
              <TabsTrigger value="import" className="flex-1 text-xs">
                <FolderOpen className="w-3 h-3 mr-1" /> Import
              </TabsTrigger>
              <TabsTrigger value="materials" className="flex-1 text-xs">
                <Paintbrush className="w-3 h-3 mr-1" /> Materials
              </TabsTrigger>
              <TabsTrigger value="scene" className="flex-1 text-xs">
                <Layers className="w-3 h-3 mr-1" /> Scene
              </TabsTrigger>
            </TabsList>

            <ScrollArea className="flex-1">

              {/* ── Import Tab ───────────────────────────────────── */}
              <TabsContent value="import" className="m-0 p-4 space-y-4">
                <div>
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Load 3D Model
                  </Label>

                  {/* File input — hidden, triggered by button */}
                  <input
                    id="file-input"
                    type="file"
                    accept=".glb,.gltf"
                    onChange={handleFileImport}
                    className="hidden"
                  />

                  {/* Drop zone */}
                  <div
                    onDrop={handleDrop}
                    onDragOver={(e) => e.preventDefault()}
                    onClick={() => document.getElementById("file-input")?.click()}
                    className="mt-2 border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:border-primary/60 hover:bg-primary/5 transition-all group"
                  >
                    <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground group-hover:text-primary transition-colors" />
                    <p className="text-sm font-medium">Drop .GLB / .GLTF here</p>
                    <p className="text-xs text-muted-foreground mt-1">or click to browse</p>
                  </div>
                </div>

                {fileUrl && (
                  <Card className="border-emerald-500/20 bg-emerald-500/5">
                    <CardContent className="pt-4 pb-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-emerald-600">{fileName}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">Model loaded successfully</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          onClick={() => { setFileUrl(null); setSelectedFile(null); setSelectedMesh(null); }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Separator />

                {/* Texture Upload */}
                <div>
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Apply Texture
                  </Label>
                  <input
                    id="texture-input"
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = URL.createObjectURL(file);
                      setTextureUrl(url);
                      setTextureFile(file);
                    }}
                    className="hidden"
                  />
                  <div
                    onClick={() => document.getElementById("texture-input")?.click()}
                    className="mt-2 border-2 border-dashed border-border rounded-lg p-4 text-center cursor-pointer hover:border-primary/60 hover:bg-primary/5 transition-all group"
                  >
                    <p className="text-sm font-medium">Upload JPG / PNG texture</p>
                    <p className="text-xs text-muted-foreground mt-1">Applied to all meshes</p>
                  </div>
                  {textureUrl && (
                    <div className="mt-2 flex items-center justify-between p-2 rounded-md bg-emerald-500/5 border border-emerald-500/20">
                      <span className="text-xs text-emerald-600 truncate">Texture loaded</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => { setTextureUrl(null); setTextureFile(null); }}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  )}
                </div>

                <Separator />

                <div>
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Primitive Templates
                  </Label>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <TemplateCard name="Cube" icon={Box} />
                    <TemplateCard name="Sphere" icon={Circle} />
                    <TemplateCard name="Cylinder" icon={Cylinder} />
                    <TemplateCard name="Custom" icon={Grid3x3} />
                  </div>
                </div>
              </TabsContent>

              {/* ── Materials Tab ─────────────────────────────────── */}
              <TabsContent value="materials" className="m-0 p-4 space-y-4">

                {/* Color picker */}
                <div>
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Base Color
                  </Label>
                  <div className="flex items-center gap-3 mt-2">
                    {/* Native color input — small, works everywhere */}
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="w-12 h-12 rounded-lg border-2 border-border cursor-pointer bg-transparent p-0.5"
                    />
                    <Input
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="font-mono text-sm"
                      maxLength={7}
                    />
                  </div>

                  {/* Quick color swatches */}
                  <div className="flex gap-1.5 mt-3 flex-wrap">
                    {["#ef4444","#f97316","#eab308","#22c55e","#3b82f6","#6366f1","#a855f7","#ec4899","#ffffff","#1f2937"].map((c) => (
                      <button
                        key={c}
                        onClick={() => setColor(c)}
                        style={{ background: c }}
                        className="w-6 h-6 rounded-full border-2 border-border hover:scale-110 transition-transform"
                        title={c}
                      />
                    ))}
                  </div>
                </div>

                <Separator />

                {/* PBR material sliders */}
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <Label className="text-sm">Metalness</Label>
                      <span className="text-xs text-muted-foreground font-mono">{metalness.toFixed(2)}</span>
                    </div>
                    {/* Slider from shadcn/Radix — value must be array */}
                    <Slider
                      value={[metalness]}
                      onValueChange={([v]) => setMetalness(v)}
                      min={0} max={1} step={0.01}
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <Label className="text-sm">Roughness</Label>
                      <span className="text-xs text-muted-foreground font-mono">{roughness.toFixed(2)}</span>
                    </div>
                    <Slider
                      value={[roughness]}
                      onValueChange={([v]) => setRoughness(v)}
                      min={0} max={1} step={0.01}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <Label className="text-sm">Wireframe</Label>
                  {/* Switch: toggles wireframe rendering mode */}
                  <Switch checked={wireframe} onCheckedChange={setWireframe} />
                </div>

                <Separator />

                {/* Material presets */}
                <div>
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Preset Materials
                  </Label>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {MATERIAL_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        onClick={() => applyPreset(preset)}
                        className="group relative h-14 rounded-lg overflow-hidden border border-border hover:border-primary/60 transition-all hover:scale-105"
                      >
                        <div className={`absolute inset-0 bg-gradient-to-br ${preset.gradient}`} />
                        <div className="relative h-full flex items-center justify-center bg-black/20 group-hover:bg-black/10 transition-colors">
                          <span className="text-xs font-semibold text-white drop-shadow-lg">{preset.name}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </TabsContent>

              {/* ── Scene Tab ─────────────────────────────────────── */}
              <TabsContent value="scene" className="m-0 p-4 space-y-4">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Scene Objects
                </Label>
                <div className="space-y-1">
                  <SceneItem name="Root Scene" visible locked={false} />
                  {fileUrl && (
                    <>
                      <SceneItem name={fileName} visible locked={false} />
                      {selectedMesh && (
                        <SceneItem name={`  ↳ ${selectedMesh}`} visible locked={false} />
                      )}
                    </>
                  )}
                  <SceneItem name="Directional Light" visible locked />
                  <SceneItem name="Ambient Light" visible locked />
                  <SceneItem name="Camera" visible locked />
                </div>
              </TabsContent>

            </ScrollArea>
          </Tabs>
        </div>

        {/* ── Viewport ──────────────────────────────────────────────── */}
        <div className="flex-1 flex flex-col overflow-hidden">

          {/* Viewport top bar */}
          <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-card/30 shrink-0">
            <div className="flex items-center space-x-2">
              <Badge variant="secondary" className="text-xs">Perspective</Badge>
              {selectedMesh && (
                <Badge variant="outline" className="text-xs text-primary border-primary/40">
                  Selected: {selectedMesh}
                </Badge>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="text-xs">
                {fileUrl ? "GLB Loaded" : "No File"}
              </Badge>
              <Button variant="ghost" size="sm" className="text-xs h-7">
                <Play className="w-3 h-3 mr-1" /> Preview AR
              </Button>
            </div>
          </div>

          {/* 3D Canvas area */}
          <div
            className="flex-1 relative bg-gradient-to-b from-slate-900 to-slate-950"
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
          >
            {!fileUrl && (
              <div className="absolute inset-0 flex flex-col items-center justify-center z-10 pointer-events-none">
                <Upload className="w-12 h-12 text-slate-600 mb-3" />
                <p className="text-slate-500 text-sm">Drop a .GLB file anywhere</p>
                <p className="text-slate-600 text-xs mt-1">or use the Import panel</p>
              </div>
            )}

            {/* Scene: actual Three.js canvas */}
            <Scene
              modelUrl={fileUrl}
              textureUrl={textureUrl} // Pass the texture
              color={color}
              metalness={metalness}
              roughness={roughness}
              wireframe={wireframe}
              showGrid={showGrid}
              showStats={showStats}
              onMeshSelect={setSelectedMesh}
              selectedMesh={selectedMesh}
              // Add these new props to make sliders work:
              position={position}
              rotation={rotation}
              scale={scale}
            />
          </div>
        </div>

        {/* ── Right Sidebar ─────────────────────────────────────────── */}
        <div className="w-72 border-l border-border bg-card/30 backdrop-blur-sm flex flex-col shrink-0">
          <Tabs defaultValue="properties" className="flex-1 flex flex-col overflow-hidden">
            <TabsList className="w-full rounded-none border-b border-border bg-transparent shrink-0">
              <TabsTrigger value="properties" className="flex-1 text-xs">
                <Settings className="w-3 h-3 mr-1" /> Properties
              </TabsTrigger>
              <TabsTrigger value="export" className="flex-1 text-xs">
                <Download className="w-3 h-3 mr-1" /> Export
              </TabsTrigger>
              <TabsTrigger value="remix" className="flex-1 text-xs">
                <GitBranch className="w-3 h-3 mr-1" /> Remix
              </TabsTrigger>
            </TabsList>

            <ScrollArea className="flex-1">

              {/* ── Properties Tab ────────────────────────────────── */}
              <TabsContent value="properties" className="m-0 p-4 space-y-4">

                {/* Transform: Position */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Position
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <XYZInputs
                      values={position}
                      onChange={setPosition}
                      step={0.1}
                    />
                  </CardContent>
                </Card>

                {/* Transform: Rotation */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Rotation (°)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <XYZInputs
                      values={rotation}
                      onChange={setRotation}
                      step={1}
                    />
                  </CardContent>
                </Card>

                {/* Transform: Scale */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Scale
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <XYZInputs
                      values={scale}
                      onChange={setScale}
                      step={0.01}
                      min={0.001}
                    />
                  </CardContent>
                </Card>

                {/* Selected mesh info */}
                {selectedMesh && (
                  <Card className="border-primary/20 bg-primary/5">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-xs">Selected Mesh</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm font-mono text-primary">{selectedMesh}</p>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="mt-2 h-7 text-xs text-muted-foreground"
                        onClick={() => setSelectedMesh(null)}
                      >
                        Deselect
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              {/* ── Export Tab ────────────────────────────────────── */}
              <TabsContent value="export" className="m-0 p-4 space-y-3">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Download Formats
                </Label>

                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={handleExportGLB}
                  disabled={!fileUrl}
                >
                  <Download className="w-4 h-4 mr-2 text-primary" />
                  <div className="text-left">
                    <div className="text-sm font-medium">Export as GLB</div>
                    <div className="text-xs text-muted-foreground">Binary GLTF — web/AR optimized</div>
                  </div>
                </Button>

                <Button variant="outline" className="w-full justify-start" disabled>
                  <Download className="w-4 h-4 mr-2 text-amber-500" />
                  <div className="text-left">
                    <div className="text-sm font-medium">Export as OBJ</div>
                    <div className="text-xs text-muted-foreground">Universal mesh format</div>
                  </div>
                </Button>

                <Button variant="outline" className="w-full justify-start" disabled>
                  <Download className="w-4 h-4 mr-2 text-emerald-500" />
                  <div className="text-left">
                    <div className="text-sm font-medium">Export as STL</div>
                    <div className="text-xs text-muted-foreground">3D printing ready</div>
                  </div>
                </Button>

                <Separator />

                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Project Actions
                </Label>

                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={handleSaveProject}
                  disabled={!fileUrl}
                >
                  <Download className="w-4 h-4 mr-2 text-blue-500" />
                  <div className="text-left">
                    <div className="text-sm font-medium">Save Project</div>
                    <div className="text-xs text-muted-foreground">Save to your private projects</div>
                  </div>
                </Button>

                <Button
                  variant="default"
                  className="w-full justify-start"
                  onClick={handlePublishProject}
                  disabled={!fileUrl}
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  <div className="text-left">
                    <div className="text-sm font-medium">Publish to Marketplace</div>
                    <div className="text-xs opacity-90">Make it available for purchase</div>
                  </div>
                </Button>

                {!fileUrl && (
                  <p className="text-xs text-muted-foreground text-center pt-2">
                    Load a model to enable export
                  </p>
                )}
              </TabsContent>

              {/* ── Remix Tab ─────────────────────────────────────── */}
              <TabsContent value="remix" className="m-0 p-4 space-y-4">
                <Card className="border-primary/20 bg-primary/5">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center">
                      <GitBranch className="w-4 h-4 mr-2" /> Remix Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">Allow Remixing</p>
                        <p className="text-xs text-muted-foreground">Let others fork this design</p>
                      </div>
                      <Switch defaultChecked />
                    </div>

                    <Separator />

                    <div>
                      <div className="flex justify-between mb-2">
                        <Label className="text-sm font-medium">Your Royalty Share</Label>
                        <span className="text-sm font-bold text-primary">{remixPercentage}%</span>
                      </div>
                      <Slider
                        value={[remixPercentage]}
                        onValueChange={([v]) => setRemixPercentage(v)}
                        min={30} max={70} step={5}
                      />
                      <p className="text-xs text-muted-foreground mt-2">
                        Derivative creators keep {100 - remixPercentage}%
                      </p>
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Allowed Modifications</Label>
                      {[
                        { label: "Color changes", defaultChecked: true },
                        { label: "Component swap", defaultChecked: true },
                        { label: "Size adjustments", defaultChecked: false },
                      ].map(({ label, defaultChecked }) => (
                        <div key={label} className="flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">{label}</span>
                          <Switch defaultChecked={defaultChecked} />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Genealogy</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center space-x-2 text-sm">
                      <div className="w-2 h-2 rounded-full bg-primary shrink-0" />
                      <span className="text-muted-foreground">Original — no parent designs</span>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

            </ScrollArea>
          </Tabs>
        </div>

      </div>
    </div>
  );
}

// -----------------------------------------------------------------------
// Sub-components
// -----------------------------------------------------------------------

// ToolButton: icon button for top toolbar with active state
function ToolButton({
  icon: Icon,
  label,
  active,
  onClick,
}: {
  icon: React.ElementType;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      className={`p-2 rounded-md transition-colors ${
        active
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      }`}
    >
      <Icon className="w-4 h-4" />
    </button>
  );
}

// XYZInputs: three number inputs for X, Y, Z axes
function XYZInputs({
  values,
  onChange,
  step = 0.1,
  min,
}: {
  values: { x: number; y: number; z: number };
  onChange: (v: { x: number; y: number; z: number }) => void;
  step?: number;
  min?: number;
}) {
  const axes = ["x", "y", "z"] as const;
  const colors = ["text-red-500", "text-emerald-500", "text-blue-500"];

  return (
    <div className="grid grid-cols-3 gap-2">
      {axes.map((axis, i) => (
        <div key={axis}>
          <label className={`text-xs font-bold uppercase ${colors[i]}`}>{axis}</label>
          <Input
            type="number"
            value={values[axis]}
            step={step}
            min={min}
            onChange={(e) => onChange({ ...values, [axis]: parseFloat(e.target.value) || 0 })}
            className="h-8 mt-1 text-xs font-mono"
          />
        </div>
      ))}
    </div>
  );
}

// TemplateCard: clickable card for primitive shape templates
function TemplateCard({ name, icon: Icon }: { name: string; icon: React.ElementType }) {
  return (
    <button className="group p-3 rounded-lg border border-border hover:border-primary/60 hover:bg-primary/5 transition-all">
      <Icon className="w-7 h-7 mx-auto mb-1.5 text-muted-foreground group-hover:text-primary transition-colors" />
      <p className="text-xs font-medium text-center">{name}</p>
    </button>
  );
}

// SceneItem: one row in the scene hierarchy list
function SceneItem({
  name,
  visible,
  locked,
}: {
  name: string;
  visible: boolean;
  locked: boolean;
}) {
  return (
    <div className="flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-muted/50 transition-colors">
      <div className="flex items-center space-x-2">
        <Layers className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
        <span className="text-xs truncate max-w-[130px]" title={name}>{name}</span>
      </div>
      <div className="flex items-center space-x-0.5">
        <Button variant="ghost" size="icon" className="h-5 w-5">
          {visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3 text-muted-foreground" />}
        </Button>
        <Button variant="ghost" size="icon" className="h-5 w-5">
          {locked ? <Lock className="w-3 h-3 text-muted-foreground" /> : <Unlock className="w-3 h-3" />}
        </Button>
      </div>
    </div>
  );
}

const CATEGORIES = ["Accessories", "Tech", "Home", "Gaming", "Lifestyle", "Art", "Architecture", "Vehicles", "Characters", "Custom Models"];

// PublishDialog: modal for publishing a design with required metadata
interface PublishDialogProps {
  remixPercentage: number;
  onPublish: (metadata: { description: string; category: string; tags: string; price: number }) => Promise<void>;
  onSaveDraft: () => Promise<void>;
}

function PublishDialog({ remixPercentage, onPublish, onSaveDraft }: PublishDialogProps) {
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState("");
  const [price, setPrice] = useState(0);
  const [publishing, setPublishing] = useState(false);

  const earnings = Math.max(0, price * 0.88);

  const handlePublish = async () => {
    if (description.trim().length < 20) {
      alert("Description must be at least 20 characters.");
      return;
    }
    if (!category) {
      alert("Please select a category.");
      return;
    }
    if (!tags.trim()) {
      alert("Please add at least one tag.");
      return;
    }
    setPublishing(true);
    try {
      await onPublish({ description, category, tags, price });
    } finally {
      setPublishing(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" className="bg-gradient-to-r from-indigo-500 to-violet-500 text-white border-0">
          <Upload className="w-4 h-4 mr-1" /> Publish
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Publish Design</DialogTitle>
          <DialogDescription>
            Fill in the details to list your design in the marketplace
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>Description <span className="text-destructive">*</span></Label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your design in at least 20 characters..."
              className="w-full mt-2 px-3 py-2 rounded-md border border-input bg-background text-sm resize-none h-24 focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <p className={`text-xs mt-1 ${description.length < 20 ? "text-destructive" : "text-muted-foreground"}`}>
              {description.length}/20 minimum characters
            </p>
          </div>

          <div>
            <Label>Category <span className="text-destructive">*</span></Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="mt-2">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Tags <span className="text-destructive">*</span></Label>
            <Input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="e.g. modern, minimalist, furniture (comma-separated)"
              className="mt-2"
            />
            <p className="text-xs text-muted-foreground mt-1">Separate tags with commas</p>
          </div>

          <div>
            <Label>Price (USD)</Label>
            <Input
              type="number"
              value={price}
              onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
              min={0}
              step={0.01}
              className="mt-2"
            />
          </div>

          {price > 0 && (
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="pt-4">
                <h4 className="font-semibold text-sm mb-3">Revenue Breakdown</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Selling Price</span>
                    <span>${price.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">− Platform Fee (12%)</span>
                    <span>−${(price * 0.12).toFixed(2)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold">
                    <span>Your Earnings</span>
                    <span className="text-emerald-600">${earnings.toFixed(2)}</span>
                  </div>
                  {remixPercentage < 100 && (
                    <p className="text-xs text-muted-foreground pt-1">
                      You also earn {remixPercentage}% royalties on derivative remixes.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex space-x-3 pt-2">
            <Button variant="outline" className="flex-1" onClick={onSaveDraft} type="button">
              Save as Draft
            </Button>
            <Button
              className="flex-1 bg-gradient-to-r from-indigo-500 to-violet-500 text-white border-0"
              onClick={handlePublish}
              disabled={publishing}
              type="button"
            >
              <Share2 className="w-4 h-4 mr-2" />
              {publishing ? "Publishing..." : "Publish Now"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Tiny Circle import fix — used in top toolbar badge
function Circle({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 8 8" fill="currentColor">
      <circle cx="4" cy="4" r="4" />
    </svg>
  );
}