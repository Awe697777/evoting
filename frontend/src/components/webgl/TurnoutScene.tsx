import { useEffect, useRef } from "react";
import * as THREE from "three";

export type TurnoutPoint = { label: string; value: number };

// Renders public aggregate turnout only. Never accepts per-voter or per-ballot data.
export function TurnoutScene({ data }: { data: TurnoutPoint[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, el.clientWidth / Math.max(el.clientHeight, 1), 0.1, 100);
    camera.position.set(0, 2, 6);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(el.clientWidth, el.clientHeight);
    el.appendChild(renderer.domElement);

    const group = new THREE.Group();
    data.forEach((d, i) => {
      const h = Math.max(0.1, d.value);
      const geom = new THREE.BoxGeometry(0.6, h, 0.6);
      const mat = new THREE.MeshStandardMaterial({ color: 0x33c3dd });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.set(i - (data.length - 1) / 2, h / 2, 0);
      group.add(mesh);
    });
    scene.add(group);
    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const light = new THREE.DirectionalLight(0xffffff, 0.8);
    light.position.set(3, 5, 4);
    scene.add(light);

    let raf = 0;
    const tick = () => {
      group.rotation.y += 0.003;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      renderer.dispose();
      el.replaceChildren();
    };
  }, [data]);

  return <div ref={ref} style={{ width: "100%", height: "360px" }} />;
}
