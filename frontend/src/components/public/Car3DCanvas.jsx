import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Sun, RotateCw, Lightbulb, Shield, Sparkles } from 'lucide-react';

const COLOR_OPTIONS = [
  { id: 'orange', name: 'Electric Orange', hex: '#ea580c', colorNum: 0xea580c, metal: 0.88, rough: 0.18 },
  { id: 'silver', name: 'Liquid Titanium', hex: '#d8dee9', colorNum: 0xd8dee9, metal: 0.95, rough: 0.12 },
  { id: 'black', name: 'Obsidian Carbon', hex: '#111827', colorNum: 0x111827, metal: 0.85, rough: 0.22 },
  { id: 'blue', name: 'Cyber Azure', hex: '#0284c7', colorNum: 0x0284c7, metal: 0.9, rough: 0.16 },
];

export default function Car3DCanvas() {
  const containerRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [currentColor, setCurrentColor] = useState(COLOR_OPTIONS[0]);
  const [headlightsOn, setHeadlightsOn] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);

  // References to 3D instances
  const bodyMaterialRef = useRef(null);
  const headlightsGroupRef = useRef([]);
  const controlsRef = useRef(null);

  // Switch paint color in real time
  const handleColorChange = useCallback((color) => {
    setCurrentColor(color);
    if (bodyMaterialRef.current) {
      bodyMaterialRef.current.color.setHex(color.colorNum);
      bodyMaterialRef.current.metalness = color.metal;
      bodyMaterialRef.current.roughness = color.rough;
      bodyMaterialRef.current.needsUpdate = true;
    }
  }, []);

  // Toggle headlights
  const toggleHeadlights = useCallback(() => {
    setHeadlightsOn((prev) => {
      const next = !prev;
      headlightsGroupRef.current.forEach((light) => {
        light.intensity = next ? 5.0 : 0.0;
      });
      return next;
    });
  }, []);

  // Toggle turntable rotation
  const toggleAutoRotate = useCallback(() => {
    setAutoRotate((prev) => {
      const next = !prev;
      if (controlsRef.current) {
        controlsRef.current.autoRotate = next;
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Check WebGL availability
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        setLoadError(true);
        setLoading(false);
        return;
      }
    } catch {
      setLoadError(true);
      setLoading(false);
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;

    // 1. Scene & Fog Setup (Deep obsidian luxury automotive studio)
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x070b12, 0.025);

    // 2. Camera Setup
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(4.2, 1.8, 4.4);

    // 3. WebGL Renderer with High Performance & Film-Tone Quality
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    // 4. OrbitControls for 360° Interaction
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 - 0.04; // Don't go below floor
    controls.minDistance = 3.0;
    controls.maxDistance = 8.0;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.2;
    controlsRef.current = controls;

    // Pause auto-rotation on user grab
    controls.addEventListener('start', () => {
      controls.autoRotate = false;
    });
    controls.addEventListener('end', () => {
      controls.autoRotate = autoRotate;
    });

    // 5. Studio Lighting Setup
    // Soft Ambient
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    // Overhead Key Studio Light (Pure Crisp White)
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.8);
    keyLight.position.set(5, 7, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    // Signature Electric Orange Rim Light (Outlines aerodynamic contours)
    const orangeRimLight = new THREE.DirectionalLight(0xf97316, 3.2);
    orangeRimLight.position.set(-6, 4, -4);
    scene.add(orangeRimLight);

    // Liquid Silver Fill Light
    const silverFillLight = new THREE.DirectionalLight(0x94a3b8, 1.8);
    silverFillLight.position.set(0, 4, -6);
    scene.add(silverFillLight);

    // Electric Orange Underglow
    const underGlow = new THREE.PointLight(0xf97316, 2.2, 5.0);
    underGlow.position.set(0, 0.15, 0);
    scene.add(underGlow);

    // Dual Projector LED Headlights (Cones projecting forward)
    const leftHeadlight = new THREE.SpotLight(0xfff7ed, 5.0, 15, Math.PI / 7, 0.35);
    leftHeadlight.position.set(1.9, 0.52, 0.72);
    leftHeadlight.target.position.set(6, 0.1, 0.72);
    scene.add(leftHeadlight);
    scene.add(leftHeadlight.target);

    const rightHeadlight = new THREE.SpotLight(0xfff7ed, 5.0, 15, Math.PI / 7, 0.35);
    rightHeadlight.position.set(1.9, 0.52, -0.72);
    rightHeadlight.target.position.set(6, 0.1, -0.72);
    scene.add(rightHeadlight);
    scene.add(rightHeadlight.target);

    headlightsGroupRef.current = [leftHeadlight, rightHeadlight];

    // 6. Reflective Studio Turntable Platform
    const floorGeo = new THREE.CylinderGeometry(4.5, 4.5, 0.05, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x090e17,
      metalness: 0.6,
      roughness: 0.25,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.y = -0.025;
    floor.receiveShadow = true;
    scene.add(floor);

    // Illuminated Electric Orange Turntable Ring
    const ringGeo = new THREE.RingGeometry(3.9, 4.05, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.005;
    scene.add(ring);

    // Inner Subtle Silver Ring
    const innerRingGeo = new THREE.RingGeometry(2.2, 2.25, 48);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: 0x94a3b8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.2,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = Math.PI / 2;
    innerRing.position.y = 0.005;
    scene.add(innerRing);

    // 7. Load Licensed Sports Car Model (GLB) with Draco Decompression
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('/draco/');

    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    let carGroup = null;

    gltfLoader.load(
      '/models/sports_car.glb',
      (gltf) => {
        carGroup = gltf.scene;

        // Compute Bounding Box to normalize dimensions & center on floor
        const box = new THREE.Box3().setFromObject(carGroup);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        // Desired car length ~ 4.2 units
        const scaleFactor = 4.2 / size.x;
        carGroup.scale.setScalar(scaleFactor);

        // Center on X and Z, and place base of tires on floor (Y = 0)
        carGroup.position.x = -center.x * scaleFactor;
        carGroup.position.y = -box.min.y * scaleFactor;
        carGroup.position.z = -center.z * scaleFactor;

        // Custom High-Quality Materials
        const bodyPaintMaterial = new THREE.MeshStandardMaterial({
          color: currentColor.colorNum,
          metalness: currentColor.metal,
          roughness: currentColor.rough,
        });
        bodyMaterialRef.current = bodyPaintMaterial;

        const rimMaterial = new THREE.MeshStandardMaterial({
          color: 0xe2e8f0,
          metalness: 0.98,
          roughness: 0.1,
        });

        const brakeCaliperMaterial = new THREE.MeshStandardMaterial({
          color: 0xea580c, // Electric orange performance brake caliper
          metalness: 0.6,
          roughness: 0.25,
        });

        const glassMaterial = new THREE.MeshStandardMaterial({
          color: 0x0f172a,
          metalness: 0.9,
          roughness: 0.05,
          transparent: true,
          opacity: 0.55,
        });

        const carbonMaterial = new THREE.MeshStandardMaterial({
          color: 0x111827,
          metalness: 0.5,
          roughness: 0.45,
        });

        // Traverse meshes and apply specialized materials and shadow casting
        carGroup.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;

            const name = child.name ? child.name.toLowerCase() : '';

            if (name.includes('body')) {
              child.material = bodyPaintMaterial;
            } else if (name.includes('rim')) {
              child.material = rimMaterial;
            } else if (name.includes('brake')) {
              child.material = brakeCaliperMaterial;
            } else if (name.includes('glass')) {
              child.material = glassMaterial;
            } else if (name.includes('carbon') || name.includes('trim')) {
              child.material = carbonMaterial;
            }
          }
        });

        scene.add(carGroup);
        setLoading(false);
      },
      undefined,
      (err) => {
        console.error('Failed to load sports_car.glb:', err);
        setLoadError(true);
        setLoading(false);
      }
    );

    // 8. Resize Handler
    const handleResize = () => {
      if (!container) return;
      const newW = container.clientWidth || 640;
      const newH = container.clientHeight || 480;
      camera.aspect = newW / newH;
      camera.updateProjectionMatrix();
      renderer.setSize(newW, newH);
    };
    window.addEventListener('resize', handleResize);

    // 9. Animation Loop
    let animationFrameId;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Subtle engine idle vibration / suspension breathing
      if (carGroup) {
        carGroup.position.y = Math.sin(elapsedTime * 2.8) * 0.008;
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    // 10. Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      dracoLoader.dispose();

      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div className="hero-3d-stage" style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* 3D WebGL Canvas */}
      <div
        ref={containerRef}
        style={{
          width: '100%',
          height: '100%',
          minHeight: '480px',
          cursor: 'grab',
          touchAction: 'none',
        }}
      />

      {/* Top Header Information Overlay */}
      <div className="stage-top-bar">
        <div className="stage-badge">
          <span className="stage-badge-dot"></span>
          <span>Live 3D Automotive Studio</span>
        </div>
        <div className="stage-status-live">
          <Sparkles size={13} color="#f97316" />
          <span>Interactive Model</span>
        </div>
      </div>

      {/* Center Drag Hint (Fades out after user interaction) */}
      <div className="stage-drag-pill">
        <span className="drag-dot"></span>
        <span>Drag to Rotate 360° • Scroll to Zoom</span>
      </div>

      {/* Loading Overlay */}
      {loading && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(7, 11, 18, 0.92)',
            zIndex: 20,
            backdropFilter: 'blur(8px)',
          }}
        >
          <div
            style={{
              width: '44px',
              height: '44px',
              border: '3px solid rgba(249, 115, 22, 0.2)',
              borderTopColor: '#f97316',
              borderRadius: '50%',
              animation: 'spin 0.9s linear infinite',
              marginBottom: '14px',
            }}
          />
          <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
          <h4 style={{ color: '#ffffff', fontSize: '15px', fontWeight: 700, marginBottom: '4px' }}>
            Rendering 3D Sports Car
          </h4>
          <p style={{ color: '#94a3b8', fontSize: '12.5px' }}>
            Loading precision aerodynamics &amp; studio reflections...
          </p>
        </div>
      )}

      {/* High-Fidelity Static Fallback (if WebGL is unsupported or file load fails) */}
      {loadError && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'radial-gradient(circle at 50% 50%, #1e293b, #070b12)',
            padding: '24px',
            textAlign: 'center',
            zIndex: 15,
          }}
        >
          <img
            src="https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=80"
            alt="Sports Car Visual"
            style={{
              width: '85%',
              maxHeight: '260px',
              objectFit: 'contain',
              marginBottom: '16px',
              filter: 'drop-shadow(0 15px 30px rgba(0,0,0,0.6))',
            }}
          />
          <h4 style={{ color: '#ffffff', fontSize: '18px', fontWeight: 800, marginBottom: '6px' }}>
            High-Performance Multi-Brand Service
          </h4>
          <p style={{ color: '#94a3b8', fontSize: '13px', maxWidth: '380px' }}>
            Complete peace of mind with authorized master mechanics and OEM diagnostic equipment.
          </p>
        </div>
      )}

      {/* Bottom Controls: Paint Customizer & Headlight Switch */}
      {!loading && !loadError && (
        <div className="stage-bottom-controls">
          {/* Paint Palette Selection */}
          <div className="paint-picker-box">
            <span className="paint-label">Finish:</span>
            {COLOR_OPTIONS.map((c) => (
              <button
                key={c.id}
                title={c.name}
                onClick={() => handleColorChange(c)}
                className={`color-swatch-btn ${currentColor.id === c.id ? 'active' : ''}`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>

          {/* Action Buttons: Headlights & Auto-Rotate */}
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={toggleHeadlights}
              className={`headlight-toggle-btn ${headlightsOn ? 'active' : ''}`}
              title="Toggle Projector Headlights"
            >
              <Lightbulb size={14} />
              <span>{headlightsOn ? 'Lights On' : 'Lights Off'}</span>
            </button>

            <button
              onClick={toggleAutoRotate}
              className={`headlight-toggle-btn ${autoRotate ? 'active' : ''}`}
              title="Toggle Turntable Rotation"
            >
              <RotateCw size={13} />
              <span>{autoRotate ? 'Rotate' : 'Paused'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
