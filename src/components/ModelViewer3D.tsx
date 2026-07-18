import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  Sparkles,
  RotateCcw,
  Settings2,
  Play,
  Pause,
  Grid,
  Sun,
  Activity,
  Cpu,
  Maximize2,
} from "lucide-react";

interface ModelViewer3DProps {
  modelUrl?: string;
  className?: string;
}

export function ModelViewer3D({
  modelUrl = "/V2KE8b4pSMXXNP76LW-UY_model.glb",
  className = "",
}: ModelViewer3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [loading, setLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Custom states for 3D customization HUD
  const [renderMode, setRenderMode] = useState<"original" | "wireframe" | "points" | "xray">(
    "original",
  );
  const [autoRotate, setAutoRotate] = useState(true);
  const [rotationSpeed, setRotationSpeed] = useState(1.0);
  const [accentColor, setAccentColor] = useState<string>("#3b82f6"); // Blue primary
  const [pointSize, setPointSize] = useState(2.0);
  const [ambientIntensity, setAmbientIntensity] = useState(0.8);
  const [showGrid, setShowGrid] = useState(true);

  // Refs to hold ThreeJS components for interactive updates
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const modelGroupRef = useRef<THREE.Group | null>(null);
  const pointsRef = useRef<THREE.Points | null>(null);
  const gridHelperRef = useRef<THREE.GridHelper | null>(null);
  const ambientLightRef = useRef<THREE.AmbientLight | null>(null);
  const pointLightRef = useRef<THREE.PointLight | null>(null);

  // Restart loading triggers
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    // 1. Initialize Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = null; // Transparent background for glassmorphic style
    scene.fog = new THREE.FogExp2(0x020617, 0.015); // subtle fade to deep space blue/black

    // 2. Initialize Camera
    const camera = new THREE.PerspectiveCamera(
      45,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000,
    );
    camera.position.set(0, 5, 12);

    // 3. Initialize WebGL Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      alpha: true, // transparent canvas background
      powerPreference: "high-performance",
    });
    rendererRef.current = renderer;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // 4. Initialize Orbit Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controlsRef.current = controls;
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 1.5; // lock bottom view slightly
    controls.minDistance = 2;
    controls.maxDistance = 35;
    controls.target.set(0, 0, 0);

    // 5. Add Grid Helper & Lights
    const gridHelper = new THREE.GridHelper(30, 30, 0x1e293b, 0x0f172a);
    gridHelper.position.y = -3;
    scene.add(gridHelper);
    gridHelperRef.current = gridHelper;

    // Ambient Lighting
    const ambientLight = new THREE.AmbientLight(0x0f172a, ambientIntensity);
    scene.add(ambientLight);
    ambientLightRef.current = ambientLight;

    // Key Directional Light
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
    dirLight.position.set(5, 12, 8);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    scene.add(dirLight);

    // Cyber Accent Point Light
    const pointLight = new THREE.PointLight(new THREE.Color(accentColor), 2.5, 20);
    pointLight.position.set(-4, 2, -4);
    scene.add(pointLight);
    pointLightRef.current = pointLight;

    // Glowing particle accent for point light position
    const lightGlowGeo = new THREE.SphereGeometry(0.1, 8, 8);
    const lightGlowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(accentColor) });
    const lightGlow = new THREE.Mesh(lightGlowGeo, lightGlowMat);
    pointLight.add(lightGlow);

    // 6. Create Model Group wrapper
    const modelGroup = new THREE.Group();
    scene.add(modelGroup);
    modelGroupRef.current = modelGroup;

    // 7. Load GLB Model
    const loader = new GLTFLoader();
    setLoading(true);
    setError(null);

    loader.load(
      modelUrl,
      (gltf) => {
        const model = gltf.scene;

        // Compute bounding box to auto-center & auto-scale model properly
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        // Centering
        model.position.x += -center.x;
        model.position.y += -center.y;
        model.position.z += -center.z;

        // Auto-scaling to logical 5 units size
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = maxDim > 0 ? 5.5 / maxDim : 1;
        modelGroup.scale.setScalar(scale);

        // Traverse & prepare materials
        model.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            mesh.castShadow = true;
            mesh.receiveShadow = true;

            // Preserve original material or apply overrides depending on renderMode
            if (mesh.material) {
              const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
              materials.forEach((mat) => {
                if (mat instanceof THREE.MeshStandardMaterial) {
                  mat.roughness = Math.min(mat.roughness, 0.6);
                  mat.metalness = Math.max(mat.metalness, 0.2);
                }
              });
            }
          }
        });

        modelGroup.add(model);

        // Adjust camera target
        controls.target.set(0, 0, 0);
        camera.position.set(0, size.y * scale * 0.4, Math.max(size.x, size.z) * scale * 1.8);
        controls.update();

        // Create secondary points particle mesh from the model vertices for "points" mode
        const vertices: number[] = [];
        model.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            const positionAttr = mesh.geometry.attributes.position;
            if (positionAttr) {
              const tempV = new THREE.Vector3();
              for (let i = 0; i < positionAttr.count; i += 2) {
                // step by 2 for performance
                tempV.fromBufferAttribute(positionAttr, i);
                // Transform point to world space relative to model group
                tempV.applyMatrix4(mesh.matrixWorld);
                // Correct for model centering
                tempV.x -= center.x;
                tempV.y -= center.y;
                tempV.z -= center.z;

                vertices.push(tempV.x * scale, tempV.y * scale, tempV.z * scale);
              }
            }
          }
        });

        if (vertices.length > 0) {
          const pointsGeo = new THREE.BufferGeometry();
          pointsGeo.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));

          const pointsMat = new THREE.PointsMaterial({
            color: new THREE.Color(accentColor),
            size: pointSize / 50,
            transparent: true,
            opacity: 0.85,
            sizeAttenuation: true,
            blending: THREE.AdditiveBlending,
          });

          const pointsMesh = new THREE.Points(pointsGeo, pointsMat);
          pointsMesh.visible = false; // off by default
          scene.add(pointsMesh);
          pointsRef.current = pointsMesh;
        }

        setLoading(false);
      },
      (xhr) => {
        if (xhr.total > 0) {
          const progress = Math.round((xhr.loaded / xhr.total) * 100);
          setLoadProgress(progress);
        } else {
          // Fallback increment
          setLoadProgress((prev) => Math.min(95, prev + 12));
        }
      },
      (err) => {
        console.error("Error loading GLTF model:", err);
        setError(
          "Failed to stream or decode 3D GLB model. File may be corrupted, empty, or inaccessible.",
        );
        setLoading(false);
      },
    );

    // 8. Animation/Render Loop
    let animationFrameId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const delta = clock.getDelta();
      const time = clock.getElapsedTime();

      // Continuous slow orbital spin
      if (autoRotate && modelGroupRef.current) {
        modelGroupRef.current.rotation.y += 0.15 * rotationSpeed * delta;
        if (pointsRef.current) {
          pointsRef.current.rotation.y = modelGroupRef.current.rotation.y;
        }
      }

      // Sine wave bobbing for floating cyber look
      if (modelGroupRef.current) {
        modelGroupRef.current.position.y = Math.sin(time * 1.2) * 0.15;
        if (pointsRef.current) {
          pointsRef.current.position.y = modelGroupRef.current.position.y;
        }
      }

      // Orbiting light effect
      if (pointLightRef.current) {
        pointLightRef.current.position.x = Math.sin(time * 1.5) * 6;
        pointLightRef.current.position.z = Math.cos(time * 1.5) * 6;
        pointLightRef.current.position.y = 1 + Math.sin(time * 0.8) * 3;
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    // 9. Resize Handling
    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current || !sceneRef.current) return;

      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      rendererRef.current.setSize(width, height);
    };

    window.addEventListener("resize", handleResize);

    // Clean up
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);

      // Dispose materials & geometries
      scene.traverse((object) => {
        if ((object as THREE.Mesh).isMesh) {
          const mesh = object as THREE.Mesh;
          mesh.geometry.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((mat) => mat.dispose());
          } else {
            mesh.material.dispose();
          }
        }
      });

      if (rendererRef.current) {
        rendererRef.current.dispose();
      }
    };
  }, [modelUrl, retryCount]);

  // Handle live UI adjustments & props modifications
  useEffect(() => {
    // 1. Render Mode Update
    const group = modelGroupRef.current;
    const points = pointsRef.current;

    if (group) {
      if (renderMode === "points" && points) {
        group.visible = false;
        points.visible = true;
      } else {
        group.visible = true;
        if (points) points.visible = false;

        group.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];

            materials.forEach((mat) => {
              if (mat instanceof THREE.Material) {
                if (renderMode === "wireframe") {
                  mat.wireframe = true;
                } else if (renderMode === "xray") {
                  mat.wireframe = false;
                  // Custom sci-fi transparent outline look
                  mat.transparent = true;
                  mat.opacity = 0.35;
                  if (mat instanceof THREE.MeshStandardMaterial) {
                    mat.emissive = new THREE.Color(accentColor);
                    mat.emissiveIntensity = 0.5;
                  }
                } else {
                  // original solid mode
                  mat.wireframe = false;
                  mat.transparent = false;
                  mat.opacity = 1.0;
                  if (mat instanceof THREE.MeshStandardMaterial) {
                    mat.emissive = new THREE.Color(0x000000);
                    mat.emissiveIntensity = 0.0;
                  }
                }
              }
            });
          }
        });
      }
    }
  }, [renderMode, accentColor]);

  // Update Point Cloud particle size on changes
  useEffect(() => {
    if (pointsRef.current && pointsRef.current.material instanceof THREE.PointsMaterial) {
      pointsRef.current.material.size = pointSize / 50;
      pointsRef.current.material.color = new THREE.Color(accentColor);
    }
  }, [pointSize, accentColor]);

  // Update Grid Helper Visibility
  useEffect(() => {
    if (gridHelperRef.current) {
      gridHelperRef.current.visible = showGrid;
    }
  }, [showGrid]);

  // Update Ambient Intensity
  useEffect(() => {
    if (ambientLightRef.current) {
      ambientLightRef.current.intensity = ambientIntensity;
    }
  }, [ambientIntensity]);

  // Update Accent Light Color
  useEffect(() => {
    if (pointLightRef.current) {
      pointLightRef.current.color = new THREE.Color(accentColor);
      // Update glow helper inside point light
      const helper = pointLightRef.current.children[0];
      if (helper && (helper as THREE.Mesh).material instanceof THREE.MeshBasicMaterial) {
        ((helper as THREE.Mesh).material as THREE.MeshBasicMaterial).color = new THREE.Color(
          accentColor,
        );
      }
    }
  }, [accentColor]);

  const handleResetCamera = () => {
    if (controlsRef.current) {
      controlsRef.current.reset();
      synth.playTick();
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full min-h-[350px] bg-slate-950/25 border border-slate-800/60 rounded-2xl overflow-hidden flex flex-col justify-between group ${className}`}
    >
      {/* 1. FUTURISTIC RETICULES & GRID LINES */}
      <div className="absolute inset-0 pointer-events-none z-10 border border-slate-800/10">
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-slate-700/30 m-4 rounded-tl" />
        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-slate-700/30 m-4 rounded-tr" />
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-slate-700/30 m-4 rounded-bl" />
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-slate-700/30 m-4 rounded-br" />
      </div>

      {/* 2. THREEJS WEBGL CANVAS */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing outline-none z-0"
      />

      {/* 3. FLOATING STATUS OVERLAYS */}
      <div className="absolute top-4 left-4 z-10 select-none pointer-events-none">
        <div className="flex items-center gap-2 bg-slate-900/80 border border-slate-800/60 backdrop-blur-md px-3 py-1.5 rounded-lg">
          <Activity className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
          <span className="font-mono text-[9px] uppercase text-slate-300 tracking-wider">
            3D ENGINE: WEBGL_2 // RENDER_STABLE
          </span>
        </div>
      </div>

      <div className="absolute top-4 right-4 z-10">
        <button
          onClick={handleResetCamera}
          className="flex items-center gap-1.5 bg-slate-900/80 hover:bg-slate-800 border border-slate-800/60 hover:border-slate-700 text-slate-300 hover:text-white backdrop-blur-md px-2.5 py-1.5 rounded-lg text-[9px] font-mono tracking-widest cursor-none transition-all"
        >
          <RotateCcw className="w-3 h-3" />
          <span>RE-CENTER</span>
        </button>
      </div>

      {/* 4. FUTURISTIC LOADING DISPLAY */}
      {loading && (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center p-6 text-center select-none">
          <div className="relative w-20 h-20 mb-5 flex items-center justify-center">
            {/* Spinning futuristic halo */}
            <div className="absolute inset-0 border-4 border-slate-800/60 rounded-full" />
            <div className="absolute inset-0 border-4 border-t-blue-500 border-r-blue-400 rounded-full animate-spin" />

            <Cpu className="w-7 h-7 text-blue-400 animate-pulse" />
          </div>

          <div className="space-y-2 max-w-sm">
            <h3 className="font-mono text-xs font-bold tracking-widest uppercase text-slate-200">
              Streaming 3D Mesh Assets
            </h3>
            <p className="font-mono text-[9px] text-slate-400 leading-normal uppercase">
              DECODING: V2KE8b4pSMXXNP76LW-UY_model.glb
            </p>

            {/* Elegant progress bar */}
            <div className="w-48 h-1 bg-slate-900 rounded-full overflow-hidden border border-slate-800/40 mx-auto mt-4">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-blue-400 transition-all duration-300"
                style={{ width: `${loadProgress}%` }}
              />
            </div>
            <span className="font-mono text-[10px] text-blue-400 font-bold block mt-1">
              {loadProgress}% COMPLETED
            </span>
          </div>
        </div>
      )}

      {/* 5. GLITCH ERROR HOLDER */}
      {error && (
        <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-md z-20 flex flex-col items-center justify-center p-6 text-center select-none border border-rose-900/30 rounded-2xl">
          <div className="w-12 h-12 bg-rose-950/40 border border-rose-500/20 text-rose-400 rounded-xl flex items-center justify-center mb-4">
            <Settings2 className="w-6 h-6 animate-spin" />
          </div>

          <div className="space-y-4 max-w-sm">
            <h3 className="font-mono text-sm font-bold tracking-widest uppercase text-rose-400">
              [ GLTF_DECODE_EXCEPTION ]
            </h3>
            <p className="font-mono text-[9px] text-slate-400 leading-relaxed uppercase">{error}</p>
            <div className="pt-2">
              <button
                onClick={() => {
                  setRetryCount((prev) => prev + 1);
                  synth.playBeep(450, 0.1);
                }}
                className="px-4 py-2 border border-rose-500/40 hover:border-rose-500 hover:bg-rose-500/10 text-rose-400 font-mono text-[10px] tracking-widest font-bold uppercase rounded cursor-none transition-all"
              >
                Retry Stream Loading
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Spacer to push controls to bottom overlay */}
      <div className="flex-1 pointer-events-none" />

      {/* 6. CONTROL PANEL HUD (Adjust parameters live!) */}
      <div className="w-full bg-slate-950/80 border-t border-slate-800/60 backdrop-blur-md p-4 flex flex-col md:flex-row items-center justify-between gap-4 relative z-10 pointer-events-auto">
        {/* Render modes toggles */}
        <div className="flex flex-col gap-1.5 self-stretch">
          <span className="font-mono text-[8px] text-slate-500 uppercase tracking-widest">
            Render Mode // Cybernetics
          </span>
          <div className="flex bg-slate-900/60 p-0.5 rounded-lg border border-slate-800/40">
            {[
              { id: "original", label: "SOLID" },
              { id: "wireframe", label: "WIREFRAME" },
              { id: "points", label: "POINTS" },
              { id: "xray", label: "X-RAY" },
            ].map((mode) => (
              <button
                key={mode.id}
                onClick={() => {
                  setRenderMode(mode.id as "original" | "wireframe" | "points" | "xray");
                  synth.playTick();
                }}
                className={`px-3 py-1 font-mono text-[9px] font-bold rounded-md transition-all cursor-none ${
                  renderMode === mode.id
                    ? "bg-blue-500 text-white shadow-lg shadow-blue-500/20"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {/* Live Accent Hue Toggles */}
        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-[8px] text-slate-500 uppercase tracking-widest text-center md:text-left">
            Accent Hue Vector
          </span>
          <div className="flex gap-2 items-center justify-center p-1 bg-slate-900/40 border border-slate-800/30 rounded-lg">
            {[
              { color: "#3b82f6", label: "bg-blue-500" }, // Blue
              { color: "#10b981", label: "bg-emerald-500" }, // Emerald
              { color: "#ef4444", label: "bg-red-500" }, // Red
              { color: "#eab308", label: "bg-yellow-500" }, // Yellow
              { color: "#a855f7", label: "bg-purple-500" }, // Violet
            ].map((item) => (
              <button
                key={item.color}
                onClick={() => {
                  setAccentColor(item.color);
                  synth.playTick();
                }}
                className={`w-3.5 h-3.5 rounded-full ${item.label} cursor-none transition-transform duration-300 ${
                  accentColor === item.color
                    ? "scale-125 border-2 border-white"
                    : "opacity-70 hover:opacity-100 hover:scale-110"
                }`}
                title={item.color}
              />
            ))}
          </div>
        </div>

        {/* Action Toggles */}
        <div className="flex items-center gap-3.5 self-stretch justify-between md:justify-end shrink-0">
          {/* Show grid helper */}
          <button
            onClick={() => {
              setShowGrid((prev) => !prev);
              synth.playTick();
            }}
            className={`p-2 border rounded-lg transition-all cursor-none ${
              showGrid
                ? "bg-slate-900 border-slate-700 text-blue-400"
                : "bg-transparent border-slate-800/40 text-slate-500 hover:text-slate-300"
            }`}
            title="Toggle Ground Grid"
          >
            <Grid className="w-4 h-4" />
          </button>

          {/* Continuous automated orbit spin */}
          <button
            onClick={() => {
              setAutoRotate((prev) => !prev);
              synth.playTick();
            }}
            className={`px-3 py-1.5 border rounded-lg font-mono text-[9px] font-bold tracking-wider flex items-center gap-1.5 cursor-none transition-all ${
              autoRotate
                ? "bg-blue-500/10 border-blue-500 text-blue-400"
                : "bg-transparent border-slate-800/40 text-slate-500 hover:text-slate-300"
            }`}
          >
            {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>AUTO_SPIN</span>
          </button>
        </div>
      </div>
    </div>
  );
}
