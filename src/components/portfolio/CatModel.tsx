// Type-only: erased at compile time, so it adds nothing to the bundle. The
// runtime copy of three arrives through the dynamic import below.

import { useEffect, useRef } from "react";
import type * as THREE from "three";
import { whenIdle } from "./idle";
import { UPRIGHT } from "./screens";
import { scroll } from "./scrollTop";

type Props = {
  className?: string;
};

/** Rotates a bone around the model's own axes, whatever its local orientation is. */
function poser(three: typeof THREE, bone: THREE.Object3D | undefined) {
  if (!bone?.parent) return () => {};
  const rest = bone.quaternion.clone();
  const parent = bone.parent.getWorldQuaternion(new three.Quaternion());
  const inverse = parent.clone().invert();
  const turn = new three.Quaternion();
  const euler = new three.Euler();
  return (x: number, y: number, z: number) => {
    turn.setFromEuler(euler.set(x, y, z));
    bone.quaternion.copy(inverse).multiply(turn).multiply(parent).multiply(rest);
  };
}

/**
 * Renders `public/cat.glb` with plain three.js — no react-three-fiber, since a
 * single static model does not need a reconciler. Everything is behind a
 * dynamic import and an IntersectionObserver, so the ~150 KB of three never
 * touches the initial page load and the render loop only runs while visible.
 */
export default function CatModel({ className }: Props) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let disposed = false;
    let teardown = () => {};
    let cancelIdle = () => {};

    const start = async () => {
      const [three, { GLTFLoader }, { MeshoptDecoder }] = await Promise.all([
        import("three"),
        import("three/examples/jsm/loaders/GLTFLoader.js"),
        import("three/examples/jsm/libs/meshopt_decoder.module.js"),
      ]);
      if (disposed || !hostRef.current) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const phone = window.matchMedia(UPRIGHT).matches;

      const scene = new three.Scene();
      const camera = new three.PerspectiveCamera(32, 1, 0.01, 100);

      const renderer = new three.WebGLRenderer({ antialias: true, alpha: true });
      renderer.debug.checkShaderErrors = import.meta.env.DEV;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.outputColorSpace = three.SRGBColorSpace;
      renderer.toneMapping = three.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      host.appendChild(renderer.domElement);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";

      scene.add(new three.HemisphereLight(0xffffff, 0xb0b0b0, 2.4));
      const key = new three.DirectionalLight(0xffffff, 2.6);
      key.position.set(3, 5, 4);
      scene.add(key);
      const rim = new three.DirectionalLight(0xffffff, 1.1);
      rim.position.set(-4, 2, -3);
      scene.add(rim);

      const pivot = new three.Group();
      scene.add(pivot);

      const loader = new GLTFLoader();
      loader.setMeshoptDecoder(MeshoptDecoder);

      // Same mesh with 1K textures: 0.7 MB instead of 2.8 MB over mobile data.
      const gltf = await loader.loadAsync(phone ? "/cat-lite.glb" : "/cat.glb").catch(() => null);
      if (disposed || !gltf) return;

      // Recentre on the origin so rotation spins around the model, not a corner.
      // One vertex in every few is enough to measure it: going through all of them,
      // with their bones, froze phones for a moment. Culling would do it again.
      const box = new three.Box3();
      const point = new three.Vector3();
      gltf.scene.updateMatrixWorld(true);
      gltf.scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.frustumCulled = false;
        const { count } = mesh.geometry.attributes.position;
        const step = Math.max(1, Math.floor(count / 1500));
        for (let i = 0; i < count; i += step) {
          box.expandByPoint(mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld));
        }
      });
      const center = box.getCenter(new three.Vector3());
      const size = box.getSize(new three.Vector3());
      gltf.scene.position.sub(center);
      pivot.add(gltf.scene);

      const extent = Math.max(size.x, size.y, size.z);
      camera.position.set(0, 0, extent * 2.4);
      camera.lookAt(0, 0, 0);

      const resize = () => {
        const { clientWidth: w, clientHeight: h } = host;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(host);

      // Phones prepare the materials in the background instead of on the first frame.
      await renderer.compileAsync(scene, camera);
      if (disposed) {
        ro.disconnect();
        renderer.dispose();
        return;
      }

      // Pointer parallax, eased towards the target each frame.
      let targetX = 0;
      let targetY = 0;
      const onPointer = (event: PointerEvent) => {
        targetX = (event.clientX / window.innerWidth - 0.5) * 0.9;
        targetY = (event.clientY / window.innerHeight - 0.5) * 0.5;
      };
      if (!reduced) window.addEventListener("pointermove", onPointer, { passive: true });

      // It looks at the cursor or the finger. Drag to spin it, click to make it hop and sway.
      // The arms stay still: they are modelled hugging the carrot, and turning them tears the
      // shoulder and sinks the paw into it.
      gltf.scene.updateMatrixWorld(true);
      const pose = (name: string) => poser(three, gltf.scene.getObjectByName(name));
      const head = pose("Head");
      const chest = pose("Spine02");
      let spin = reduced ? 0 : -4.4;
      let velocity = 0;
      let grip: { id: number; x: number; y: number; from: number } | null = null;
      let greeted = -10;
      const stretch = new three.Vector3();
      const grab = (event: PointerEvent) => {
        grip = { id: event.pointerId, x: event.clientX, y: event.clientY, from: event.clientX };
        velocity = 0;
      };
      const drag = (event: PointerEvent) => {
        if (grip?.id !== event.pointerId) return;
        velocity = (event.clientX - grip.x) * 0.0125;
        spin += velocity;
        grip.x = event.clientX;
      };
      const release = (event: PointerEvent) => {
        if (grip?.id !== event.pointerId) return;
        const still =
          Math.abs(event.clientX - grip.from) < 8 && Math.abs(event.clientY - grip.y) < 8;
        if (still && event.type === "pointerup") greeted = performance.now() / 1000;
        grip = null;
      };
      if (!reduced) {
        host.addEventListener("pointerdown", grab);
        window.addEventListener("pointermove", drag, { passive: true });
        window.addEventListener("pointerup", release);
        window.addEventListener("pointercancel", release);
      }
      let lookX = 0;
      let lookY = 0;
      const animate = (t: number) => {
        lookX += (targetX - lookX) * 0.07;
        lookY += (targetY - lookY) * 0.07;
        if (!grip) {
          velocity *= 0.95;
          spin += velocity;
          const front = Math.round(spin / (Math.PI * 2)) * Math.PI * 2;
          if (Math.abs(velocity) < 0.03) spin += (front - spin) * 0.055;
        }
        const scrolled = Math.min(1, scroll.y / scroll.view);
        const since = performance.now() / 1000 - greeted;
        const cheer = since < 1.7 ? Math.sin((since / 1.7) * Math.PI) : 0;
        const hop = since < 0.62 ? Math.sin((since / 0.62) * Math.PI) : 0;
        const sway = cheer * Math.sin(since * 11);
        const landing = 1 - Math.min(t * 1.1, 1);
        pivot.rotation.set(
          lookY * 0.16,
          spin + Math.sin(t * 0.5) * 0.12 + lookX * (phone ? 0 : 0.7) + scrolled * 2.4,
          Math.sin(t * 0.9) * 0.012 + sway * 0.055,
        );
        pivot.position.y =
          extent * (Math.sin(t * 1.6) * 0.008 + hop * 0.09 + landing ** 3 * 0.5) -
          scrolled * extent * 0.06;
        pivot.scale.multiply(stretch.set(1 - hop * 0.03, 1 + hop * 0.045, 1 - hop * 0.03));
        head(lookY * 0.5, lookX * 0.75, Math.sin(t * 0.9) * 0.05 - sway * 0.09);
        chest(Math.sin(t * 1.6) * 0.018, lookX * 0.12, 0);
      };

      // A pinned cover stays "visible" after the projects have slid over it.
      const cover = host.closest(".cover");
      const pinned = cover !== null && getComputedStyle(cover).position === "sticky";

      let frame = 0;
      let visible = true;
      let entered = reduced ? 1 : 0;
      const started = performance.now();

      const tick = () => {
        frame = requestAnimationFrame(tick);
        if (!visible || (pinned && scroll.y > scroll.view)) return;

        const t = (performance.now() - started) / 1000;
        entered = reduced ? 1 : Math.min(t * 1.5, 1);
        const ease = 1 - (1 - entered) ** 3;
        pivot.scale.setScalar(ease);

        if (reduced) {
          pivot.rotation.set(0, phone ? 0.2 : 0.5, 0);
        } else animate(t);

        renderer.render(scene, camera);
      };
      tick();

      // Idle when off-screen so an unseen canvas never burns a frame budget.
      const io = new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting;
        },
        { rootMargin: "120px" },
      );
      io.observe(host);

      teardown = () => {
        cancelAnimationFrame(frame);
        io.disconnect();
        ro.disconnect();
        window.removeEventListener("pointermove", onPointer);
        host.removeEventListener("pointerdown", grab);
        window.removeEventListener("pointermove", drag);
        window.removeEventListener("pointerup", release);
        window.removeEventListener("pointercancel", release);
        scene.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (!mesh.isMesh) return;
          mesh.geometry?.dispose();
          const mat = mesh.material;
          for (const m of Array.isArray(mat) ? mat : [mat]) {
            for (const value of Object.values(m)) {
              if (value && (value as THREE.Texture).isTexture) (value as THREE.Texture).dispose();
            }
            m.dispose();
          }
        });
        renderer.dispose();
        renderer.domElement.remove();
      };
    };

    // Wait until it is nearly on screen before pulling three.js down at all.
    const gate = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        gate.disconnect();
        cancelIdle = whenIdle(start);
      },
      { rootMargin: "300px" },
    );
    gate.observe(host);

    return () => {
      disposed = true;
      cancelIdle();
      gate.disconnect();
      teardown();
    };
  }, []);

  return <div ref={hostRef} aria-hidden="true" className={className} />;
}
