"use client";

import { useEffect, useImperativeHandle, useRef, forwardRef } from "react";
import { Camera, Mesh, Plane, Program, Renderer, Texture, Transform } from "ogl";

export interface FlexCarouselItem {
  id: string;
  title: string;
  image: string;
}

export interface FlexCarouselHandle {
  step: (dir: -1 | 1) => void;
  goTo: (index: number) => void;
}

interface FlexCarouselProps {
  items: FlexCarouselItem[];
  onChangeIndex: (index: number) => void;
  autoplay?: boolean;
  autoplayInterval?: number;
}

const VERTEX_SHADER = `
  attribute vec3 position;
  attribute vec2 uv;
  uniform mat4 modelViewMatrix;
  uniform mat4 projectionMatrix;
  uniform float uBend;
  uniform float uSpeed;
  uniform float uFocus;
  varying vec2 vUv;
  varying float vEdge;

  void main() {
    vUv = uv;
    vec3 p = position;
    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);

    float distFromCenter = mvPos.x;
    float edgeFactor = smoothstep(0.4, 4.4, abs(distFromCenter));
    vEdge = edgeFactor;

    // curl=twist: twist around X axis + curve back in Z at edges, flattening when focused
    float twistAngle = distFromCenter * 0.16 * uBend * (1.0 - uFocus * 0.85);
    float s = sin(twistAngle);
    float c = cos(twistAngle);
    float twistedY = p.y * c - p.z * s;
    float twistedZ = p.y * s + p.z * c;

    p.y = twistedY;
    p.z = twistedZ;
    mvPos = modelViewMatrix * vec4(p, 1.0);

    mvPos.z -= edgeFactor * uBend * 0.75 * (1.0 - uFocus * 0.85);
    mvPos.y += sin(uv.x * 3.14159) * uSpeed * 0.04 * (1.0 - uFocus);

    gl_Position = projectionMatrix * mvPos;
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  uniform sampler2D tMap;
  uniform float uAlpha;
  uniform float uDispersion;
  varying vec2 vUv;
  varying float vEdge;

  void main() {
    vec2 uv = vUv;
    float shift = vEdge * uDispersion;
    float r = texture2D(tMap, uv + vec2(shift, 0.0)).r;
    float g = texture2D(tMap, uv).g;
    float b = texture2D(tMap, uv - vec2(shift, 0.0)).b;

    float edgeFade = 1.0 - smoothstep(0.55, 1.0, vEdge) * 0.5;
    gl_FragColor = vec4(r, g, b, uAlpha * edgeFade);
  }
`;

export const FlexCarousel = forwardRef<FlexCarouselHandle, FlexCarouselProps>(
  function FlexCarousel(
    { items, onChangeIndex, autoplay = true, autoplayInterval = 4200 },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const onChangeRef = useRef(onChangeIndex);
    onChangeRef.current = onChangeIndex;

    const stateRef = useRef({
      scrollCurrent: 0,
      scrollTarget: 0,
      isDragging: false,
      startX: 0,
      dragStartScroll: 0,
      lastReported: 0,
      isHovered: false,
      velocity: 0,
      total: items.length,
    });

    stateRef.current.total = items.length;

    useImperativeHandle(ref, () => ({
      step(dir: -1 | 1) {
        stateRef.current.scrollTarget = Math.round(stateRef.current.scrollTarget) + dir;
      },
      goTo(targetIndex: number) {
        const total = stateRef.current.total;
        if (total === 0) return;
        const current = Math.round(stateRef.current.scrollTarget);
        const currentMod = ((current % total) + total) % total;
        let delta = targetIndex - currentMod;
        if (delta > total / 2) delta -= total;
        if (delta < -total / 2) delta += total;
        stateRef.current.scrollTarget = current + delta;
      },
    }));

    useEffect(() => {
      const container = containerRef.current;
      if (!container || items.length === 0) return;

      stateRef.current.scrollCurrent = 0;
      stateRef.current.scrollTarget = 0;
      stateRef.current.lastReported = 0;

      let renderer: Renderer;
      try {
        renderer = new Renderer({
          alpha: true,
          antialias: true,
          dpr: Math.min(window.devicePixelRatio, 2),
        });
      } catch {
        return;
      }

      const gl = renderer.gl;
      container.innerHTML = "";
      container.appendChild(gl.canvas);
      gl.canvas.style.width = "100%";
      gl.canvas.style.height = "100%";
      gl.canvas.style.display = "block";

      const camera = new Camera(gl, { fov: 42 });
      camera.position.z = 4.9;

      const scene = new Transform();
      // fit=landscape (~16:9 landscape plane)
      const geometry = new Plane(gl, {
        width: 3.8,
        height: 2.15,
        widthSegments: 32,
        heightSegments: 20,
      });

      const total = items.length;
      const spacing = 4.15;

      const meshes = items.map((item, i) => {
        const texture = new Texture(gl, { generateMipmaps: true });
        const img = new window.Image();
        img.crossOrigin = "anonymous";
        img.src = item.image;
        img.onload = () => {
          texture.image = img;
        };

        const program = new Program(gl, {
          vertex: VERTEX_SHADER,
          fragment: FRAGMENT_SHADER,
          transparent: true,
          uniforms: {
            tMap: { value: texture },
            uBend: { value: 1.0 },
            uSpeed: { value: 0 },
            uFocus: { value: i === 0 ? 1 : 0 },
            uAlpha: { value: 1 },
            uDispersion: { value: 0.01 },
          },
        });

        const mesh = new Mesh(gl, { geometry, program });
        mesh.setParent(scene);
        return { mesh, program, index: i };
      });

      const handleResize = () => {
        const width = container.clientWidth;
        const height = container.clientHeight;
        if (!width || !height) return;
        renderer.setSize(width, height);
        camera.perspective({ aspect: width / height });
      };
      handleResize();
      window.addEventListener("resize", handleResize);

      const onPointerDown = (e: PointerEvent) => {
        stateRef.current.isDragging = true;
        stateRef.current.startX = e.clientX;
        stateRef.current.dragStartScroll = stateRef.current.scrollTarget;
      };

      const onPointerMove = (e: PointerEvent) => {
        if (!stateRef.current.isDragging) return;
        const dx = (e.clientX - stateRef.current.startX) / 320;
        stateRef.current.scrollTarget = stateRef.current.dragStartScroll - dx;
      };

      const onPointerUp = (e: PointerEvent) => {
        if (!stateRef.current.isDragging) return;
        stateRef.current.isDragging = false;
        const moved = Math.abs(e.clientX - stateRef.current.startX);
        if (moved < 6) {
          const rect = container.getBoundingClientRect();
          const relX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          const offsetCards = Math.round(relX * 1.15);
          stateRef.current.scrollTarget =
            Math.round(stateRef.current.scrollTarget) + offsetCards;
        } else {
          stateRef.current.scrollTarget = Math.round(stateRef.current.scrollTarget);
        }
      };

      const onWheel = (e: WheelEvent) => {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
          e.preventDefault();
          stateRef.current.scrollTarget += (e.deltaX || e.deltaY) * 0.0035;
        }
      };

      const canvas = gl.canvas;
      canvas.addEventListener("pointerdown", onPointerDown);
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);
      canvas.addEventListener("wheel", onWheel, { passive: false });

      let rafId = 0;
      let lastTime = performance.now();

      const render = (now: number) => {
        rafId = requestAnimationFrame(render);
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        const s = stateRef.current;
        const prev = s.scrollCurrent;
        // Frame-rate-independent smooth damping
        const lerpFactor = 1 - Math.exp(-8.5 * dt);
        s.scrollCurrent += (s.scrollTarget - s.scrollCurrent) * lerpFactor;
        s.velocity = s.scrollCurrent - prev;

        const wrappedCenter = ((Math.round(s.scrollCurrent) % total) + total) % total;
        if (wrappedCenter !== s.lastReported) {
          s.lastReported = wrappedCenter;
          onChangeRef.current(wrappedCenter);
        }

        meshes.forEach(({ mesh, program, index }) => {
          let offset = index - s.scrollCurrent;
          offset = ((((offset + total / 2) % total) + total) % total) - total / 2;

          const isCenter = Math.max(0, 1 - Math.abs(offset));
          mesh.position.x = offset * spacing;
          mesh.position.z = isCenter * 0.65;
          mesh.scale.set(0.9 + isCenter * 0.14, 0.9 + isCenter * 0.14, 1);

          program.uniforms.uSpeed.value = s.velocity * 10;
          program.uniforms.uFocus.value = isCenter;
        });

        renderer.render({ scene, camera });
      };
      rafId = requestAnimationFrame(render);

      let autoTimer: ReturnType<typeof setInterval> | undefined;
      if (autoplay && total > 1) {
        autoTimer = setInterval(() => {
          if (!stateRef.current.isHovered && !stateRef.current.isDragging) {
            stateRef.current.scrollTarget = Math.round(stateRef.current.scrollTarget) + 1;
          }
        }, autoplayInterval);
      }

      return () => {
        cancelAnimationFrame(rafId);
        if (autoTimer) clearInterval(autoTimer);
        window.removeEventListener("resize", handleResize);
        canvas.removeEventListener("pointerdown", onPointerDown);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerUp);
        canvas.removeEventListener("wheel", onWheel);
      };
    }, [items, autoplay, autoplayInterval]);

    return (
      <div
        ref={containerRef}
        onMouseEnter={() => {
          stateRef.current.isHovered = true;
        }}
        onMouseLeave={() => {
          stateRef.current.isHovered = false;
        }}
        style={{
          WebkitMaskImage:
            "linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)",
          maskImage:
            "linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)",
        }}
        className="relative h-[340px] w-full cursor-grab select-none active:cursor-grabbing sm:h-[460px]"
      />
    );
  }
);
