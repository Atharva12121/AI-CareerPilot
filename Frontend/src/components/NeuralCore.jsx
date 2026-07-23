import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function NeuralCore({ theme }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 1000);
    camera.position.z = 5.4;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const palette = theme === "dark"
      ? { primary: 0xddb7ff, secondary: 0x44e2cd, core: 0xfabc4e, light: 0xffffff }
      : { primary: 0x007a85, secondary: 0x4f46e5, core: 0x00dbe7, light: 0xffffff };

    const group = new THREE.Group();
    scene.add(group);

    const shellGeometry = new THREE.IcosahedronGeometry(1.78, 4);
    const shellMaterial = new THREE.MeshPhongMaterial({
      color: palette.primary,
      emissive: palette.primary,
      emissiveIntensity: theme === "dark" ? 0.45 : 0.18,
      wireframe: true,
      transparent: true,
      opacity: theme === "dark" ? 0.42 : 0.32,
      shininess: 90
    });
    const shell = new THREE.Mesh(shellGeometry, shellMaterial);
    group.add(shell);

    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.72, 2),
      new THREE.MeshPhongMaterial({
        color: palette.core,
        emissive: palette.core,
        emissiveIntensity: theme === "dark" ? 1.1 : 0.85,
        transparent: true,
        opacity: 0.78
      })
    );
    group.add(core);

    const ringMaterial = new THREE.MeshBasicMaterial({
      color: palette.secondary,
      transparent: true,
      opacity: theme === "dark" ? 0.28 : 0.22,
      side: THREE.DoubleSide
    });

    [0, 1, 2].forEach((index) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.25 + index * 0.18, 0.008, 12, 120), ringMaterial.clone());
      ring.rotation.x = Math.PI / 2 + index * 0.48;
      ring.rotation.y = index * 0.72;
      ring.userData.speed = 0.003 + index * 0.0015;
      group.add(ring);
    });

    const neuronMaterial = new THREE.MeshBasicMaterial({ color: palette.secondary });
    const neurons = new THREE.Group();
    for (let i = 0; i < 72; i += 1) {
      const neuron = new THREE.Mesh(new THREE.SphereGeometry(i % 7 === 0 ? 0.035 : 0.022, 8, 8), neuronMaterial);
      const phi = Math.acos(-1 + (2 * i) / 72);
      const theta = Math.sqrt(72 * Math.PI) * phi;
      const radius = 2.22 + (i % 9) * 0.035;
      neuron.position.set(
        radius * Math.cos(theta) * Math.sin(phi),
        radius * Math.sin(theta) * Math.sin(phi),
        radius * Math.cos(phi)
      );
      neuron.userData.axis = new THREE.Vector3(Math.random(), Math.random(), Math.random()).normalize();
      neuron.userData.speed = 0.0035 + Math.random() * 0.006;
      neurons.add(neuron);
    }
    group.add(neurons);

    scene.add(new THREE.AmbientLight(palette.light, theme === "dark" ? 0.72 : 0.92));
    const keyLight = new THREE.PointLight(palette.primary, theme === "dark" ? 2.2 : 1.6, 12);
    keyLight.position.set(4, 4, 5);
    scene.add(keyLight);

    const pointer = { x: 0, y: 0 };
    const onPointerMove = (event) => {
      const rect = container.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
    };
    container.addEventListener("pointermove", onPointerMove);

    const resize = () => {
      const width = container.clientWidth || 520;
      const height = container.clientHeight || 520;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener("resize", resize);

    const basePositions = shellGeometry.attributes.position.array.slice();
    const startTime = performance.now();
    let frameId = 0;

    const animate = () => {
      const time = (performance.now() - startTime) * 0.001;
      frameId = requestAnimationFrame(animate);

      group.rotation.y += (pointer.x * 0.42 - group.rotation.y) * 0.045;
      group.rotation.x += (pointer.y * 0.26 - group.rotation.x) * 0.045;
      group.rotation.z = Math.sin(time * 0.3) * 0.08;

      const position = shellGeometry.attributes.position;
      for (let i = 0; i < position.count; i += 1) {
        const ix = i * 3;
        const vector = new THREE.Vector3(basePositions[ix], basePositions[ix + 1], basePositions[ix + 2]);
        const wave = Math.sin(vector.length() * 5.8 + time * 2.1) * 0.045;
        vector.normalize().multiplyScalar(1.78 + wave);
        position.setXYZ(i, vector.x, vector.y, vector.z);
      }
      position.needsUpdate = true;

      core.scale.setScalar(1 + Math.sin(time * 3.1) * 0.09);
      neurons.children.forEach((neuron) => neuron.position.applyAxisAngle(neuron.userData.axis, neuron.userData.speed));
      group.children.forEach((child) => {
        if (child.geometry?.type === "TorusGeometry") child.rotation.z += child.userData.speed;
      });
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      container.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", resize);
      renderer.dispose();
      shellGeometry.dispose();
      shellMaterial.dispose();
      ringMaterial.dispose();
      neuronMaterial.dispose();
      container.removeChild(renderer.domElement);
    };
  }, [theme]);

  return <div className="neural-core" ref={mountRef} aria-hidden="true" />;
}
