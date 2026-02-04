import { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { gsap } from 'gsap';

const GradientLaptop = forwardRef((props, ref) => {
  const containerRef = useRef(null);
  const rendererRef = useRef(null);
  const laptopRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const animationIdRef = useRef(null);
  const isMountedRef = useRef(false);
  const shouldRotateRef = useRef(true);
  const shouldFloatRef = useRef(true);

  useImperativeHandle(ref, () => ({
    getContainer: () => containerRef.current,
    getLaptop: () => laptopRef.current,
    setRotating: (value) => {
      shouldRotateRef.current = value;
    },
    setFloating: (value) => {
      shouldFloatRef.current = value;
    },
    // NEW: Method to set X-axis rotation
    setRotationX: (radians) => {
      if (laptopRef.current) {
        laptopRef.current.rotation.x = radians;
      }
    },
  }));

  useEffect(() => {
    const container = containerRef.current;
    if (!container || isMountedRef.current) return;

    const forceReflow = () => {
      const display = container.style.display;
      container.style.display = 'none';
      container.offsetHeight;
      container.style.display = display;
    };
    forceReflow();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    if (width === 0 || height === 0) {
      console.warn('Container has zero dimensions, retrying...');
      setTimeout(() => {
        if (!isMountedRef.current) {
          window.location.reload();
        }
      }, 100);
      return;
    }

    isMountedRef.current = true;

    try {
      const scene = new THREE.Scene();
      scene.background = null;
      sceneRef.current = scene;

      const isMobile = width < 768;
      const camera = new THREE.PerspectiveCamera(
        isMobile ? 40 : 35,
        width / height,
        0.1,
        1000
      );
      camera.position.set(0, isMobile ? 2 : 2, isMobile ? 10 : 8);
      camera.lookAt(0, 0, 0);
      cameraRef.current = camera;

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        precision: 'highp',
        logarithmicDepthBuffer: true,
      });

      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(0x000000, 0);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.8;
      renderer.physicallyCorrectLights = true;

      while (container.firstChild) {
        container.removeChild(container.firstChild);
      }
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      container.appendChild(renderer.domElement);
      rendererRef.current = renderer;

      // === LOAD MACBOOK MODEL ===
      const loader = new GLTFLoader();
      loader.load(
        '/models/macbook/scene.gltf',
        (gltf) => {
          const model = gltf.scene;
          laptopRef.current = model;

          const box = new THREE.Box3().setFromObject(model);
          const size = box.getSize(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z);

          const scale = isMobile ? 2.5 / maxDim : 3 / maxDim;
          model.scale.setScalar(scale);

          const center = box.getCenter(new THREE.Vector3());
          model.position.x = -center.x * scale;
          model.position.y = -center.y * scale;
          model.position.z = -center.z * scale;

          model.traverse((child) => {
            if (child.isMesh) {
              child.castShadow = true;
              child.receiveShadow = true;

              if (child.material) {
                child.material.needsUpdate = true;
                if (child.material.metalness !== undefined) {
                  child.material.metalness = Math.max(child.material.metalness, 0.7);
                }
                if (child.material.roughness !== undefined) {
                  child.material.roughness = Math.min(child.material.roughness, 0.4);
                }
              }
            }
          });

          scene.add(model);
          console.log('✅ MacBook loaded (Responsive)');
          
          // EMIT MODEL LOADED EVENT
          window.dispatchEvent(new Event('model-loaded'));
        },
        (progress) => {
          if (progress.total > 0) {
            const percent = (progress.loaded / progress.total) * 100;
            console.log(`⏳ Loading: ${percent.toFixed(1)}%`);
          }
        },
        (error) => {
          console.error('❌ Error loading model:', error);
          
          // EMIT MODEL ERROR EVENT
          window.dispatchEvent(new Event('model-error'));
        }
      );

      // === LIGHTING (UNCHANGED - HYPER REALISTIC) ===
      const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
      scene.add(ambientLight);

      const keyLight = new THREE.DirectionalLight(0xffffff, 2.8);
      keyLight.position.set(10, 12, 10);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = isMobile ? 2048 : 4096;
      keyLight.shadow.mapSize.height = isMobile ? 2048 : 4096;
      keyLight.shadow.camera.near = 0.1;
      keyLight.shadow.camera.far = 100;
      keyLight.shadow.bias = -0.0001;
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xffffff, 2);
      fillLight.position.set(-8, 6, 8);
      scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight(0xffffff, 1.5);
      rimLight.position.set(0, 5, -10);
      scene.add(rimLight);

      const accentLight1 = new THREE.PointLight(0x2180a1, 2.5);
      accentLight1.position.set(-5, 4, 5);
      scene.add(accentLight1);

      const accentLight2 = new THREE.PointLight(0x00d4ff, 2);
      accentLight2.position.set(5, 3, -4);
      scene.add(accentLight2);

      const hemiLight = new THREE.HemisphereLight(0xffffff, 0x555555, 1.8);
      scene.add(hemiLight);

      const topLight = new THREE.PointLight(0xffffff, 1.5);
      topLight.position.set(0, 8, 0);
      scene.add(topLight);

      const handleResize = () => {
        if (!container) return;

        const newWidth = container.clientWidth || window.innerWidth;
        const newHeight = container.clientHeight || window.innerHeight;

        if (newWidth > 0 && newHeight > 0) {
          const newIsMobile = newWidth < 768;
          camera.fov = newIsMobile ? 40 : 35;
          camera.aspect = newWidth / newHeight;
          camera.updateProjectionMatrix();

          renderer.setSize(newWidth, newHeight);
        }
      };

      let lastTime = Date.now();
      const animate = () => {
        animationIdRef.current = requestAnimationFrame(animate);

        const currentTime = Date.now();
        const deltaTime = (currentTime - lastTime) * 0.001;
        lastTime = currentTime;

        if (shouldRotateRef.current && laptopRef.current) {
          laptopRef.current.rotation.y += deltaTime * 0.2;
        }

        if (shouldFloatRef.current && laptopRef.current) {
          const baseY = laptopRef.current.position.y;
          const offset = Math.sin(currentTime * 0.0003) * 0.05;
          laptopRef.current.position.y = baseY + offset * 0.1;
        }

        renderer.render(scene, camera);
      };

      window.addEventListener('resize', handleResize);
      animate();

      return () => {
        isMountedRef.current = false;
        window.removeEventListener('resize', handleResize);

        if (animationIdRef.current) cancelAnimationFrame(animationIdRef.current);

        if (container && renderer.domElement && container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }

        if (laptopRef.current) {
          laptopRef.current.traverse((child) => {
            if (child.isMesh) {
              if (child.geometry) child.geometry.dispose();
              if (child.material) {
                if (Array.isArray(child.material)) {
                  child.material.forEach((mat) => {
                    if (mat.map) mat.map.dispose();
                    if (mat.normalMap) mat.normalMap.dispose();
                    if (mat.roughnessMap) mat.roughnessMap.dispose();
                    if (mat.metalnessMap) mat.metalnessMap.dispose();
                    mat.dispose();
                  });
                } else {
                  if (child.material.map) child.material.map.dispose();
                  if (child.material.normalMap) child.material.normalMap.dispose();
                  if (child.material.roughnessMap) child.material.roughnessMap.dispose();
                  if (child.material.metalnessMap) child.material.metalnessMap.dispose();
                  child.material.dispose();
                }
              }
            }
          });
        }

        renderer.dispose();
      };
    } catch (error) {
      console.error('Three.js initialization error:', error);
      isMountedRef.current = false;
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full h-full"
      style={{ 
        touchAction: 'pan-y',
        minHeight: '300px',
        position: 'relative'
      }}
    />
  );
});

GradientLaptop.displayName = 'GradientLaptop';

export default GradientLaptop;
