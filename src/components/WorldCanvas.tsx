import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { resolveWalkPosition } from '../game/rules';
import type { InteractableHint, InteractableId, QuestState, SceneMode } from '../types/gift';
import { buildIndoorWorld, buildOutdoorWorld, type IndoorWorld, type OutdoorWorld } from '../three/worldBuilder';

export interface VirtualMoveRef {
  x: number;
  z: number;
}

interface WorldCanvasProps {
  sceneMode: SceneMode;
  quest: QuestState;
  hijabColor: string;
  outfitColor: string;
  paused: boolean;
  virtualMoveRef: React.MutableRefObject<VirtualMoveRef>;
  onInteract: (id: InteractableId) => void;
  onHintChange: (hint: InteractableHint | null) => void;
}

const _vec3 = new THREE.Vector3();
const _targetCam = new THREE.Vector3();
const _lookAt = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export function WorldCanvas({
  sceneMode,
  quest,
  hijabColor,
  outfitColor,
  paused,
  virtualMoveRef,
  onInteract,
  onHintChange,
}: WorldCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneModeRef = useRef<SceneMode>(sceneMode);
  const questRef = useRef<QuestState>(quest);
  const pausedRef = useRef<boolean>(paused);
  const onInteractRef = useRef(onInteract);
  const onHintChangeRef = useRef(onHintChange);
  const worldColorsRef = useRef<{ hijab: string; outfit: string }>({ hijab: hijabColor, outfit: outfitColor });
  const outdoorRef = useRef<OutdoorWorld | null>(null);
  const indoorRef = useRef<IndoorWorld | null>(null);
  const moveTargetRef = useRef<THREE.Vector2 | null>(null);
  const pendingInteractRef = useRef<InteractableId | null>(null);
  const prevSceneModeRef = useRef<SceneMode>(sceneMode);

  sceneModeRef.current = sceneMode;
  questRef.current = quest;
  pausedRef.current = paused;
  onInteractRef.current = onInteract;
  onHintChangeRef.current = onHintChange;

  useEffect(() => {
    if (worldColorsRef.current.hijab !== hijabColor || worldColorsRef.current.outfit !== outfitColor) {
      worldColorsRef.current = { hijab: hijabColor, outfit: outfitColor };
      outdoorRef.current?.updatePlayerColors(hijabColor, outfitColor);
      indoorRef.current?.updatePlayerColors(hijabColor, outfitColor);
    }
  }, [hijabColor, outfitColor]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.98;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    container.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Shared PMREM studio reflection map for metallic key & lantern trims
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const outdoor = buildOutdoorWorld(maxAniso, worldColorsRef.current.hijab, worldColorsRef.current.outfit, isSoftwareGl);
    const indoor = buildIndoorWorld(maxAniso, worldColorsRef.current.hijab, worldColorsRef.current.outfit, isSoftwareGl);
    outdoor.scene.environment = envTex;
    indoor.scene.environment = envTex;
    outdoorRef.current = outdoor;
    indoorRef.current = indoor;

    const camera = new THREE.PerspectiveCamera(
      44,
      (container.clientWidth || window.innerWidth) / Math.max(1, container.clientHeight || window.innerHeight),
      0.1,
      160
    );
    camera.position.set(0, 5.5, 14.2);
    camera.lookAt(0, 1.6, -1.0);

    if (!isSoftwareGl) {
      renderer.compile(outdoor.scene, camera);
      renderer.compile(indoor.scene, camera);
    }

    // Input state
    const keys = new Set<string>();
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hitPoint = new THREE.Vector3();

    let lastNearestId: InteractableId | null = null;
    let lastHintTime = 0;

    const findNearest = (world: OutdoorWorld | IndoorWorld) => {
      const p = world.playerGroup.position;
      let best = null as (typeof world.interactables)[number] | null;
      let bestDist = Infinity;
      for (const item of world.interactables) {
        const dx = p.x - item.position.x;
        const dz = p.z - item.position.z;
        const d = Math.hypot(dx, dz);
        if (d < item.radius && d < bestDist) {
          bestDist = d;
          best = item;
        }
      }
      return best;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
        e.preventDefault();
      }
      keys.add(k);
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        moveTargetRef.current = null;
        pendingInteractRef.current = null;
      }
      if ((k === 'e' || k === ' ' || k === 'enter') && !pausedRef.current) {
        const world = sceneModeRef.current === 'indoor' ? indoor : outdoor;
        const nearest = findNearest(world);
        if (nearest) {
          onInteractRef.current(nearest.id);
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keys.delete(e.key.toLowerCase());
    };

    const clearKeys = () => {
      keys.clear();
      moveTargetRef.current = null;
    };

    const handleCanvasPointerDown = (e: PointerEvent) => {
      if (pausedRef.current) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const world = sceneModeRef.current === 'indoor' ? indoor : outdoor;

      // Check direct click on interactable props
      const clickableMeshes: THREE.Object3D[] = [];
      world.interactables.forEach((it) => {
        if (it.mesh) clickableMeshes.push(it.mesh);
      });
      const hits = raycaster.intersectObjects(clickableMeshes, true);
      if (hits.length > 0) {
        const hitObj = hits[0].object;
        const matched = world.interactables.find((it) => {
          let cur: THREE.Object3D | null = hitObj;
          while (cur) {
            if (cur === it.mesh) return true;
            cur = cur.parent;
          }
          return false;
        });
        if (matched) {
          const dist = Math.hypot(
            world.playerGroup.position.x - matched.position.x,
            world.playerGroup.position.z - matched.position.z
          );
          if (dist < matched.radius + 0.6) {
            onInteractRef.current(matched.id);
          } else {
            moveTargetRef.current = new THREE.Vector2(matched.position.x, matched.position.z);
            pendingInteractRef.current = matched.id;
          }
          return;
        }
      }

      // Otherwise click-to-walk on ground plane
      if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
        moveTargetRef.current = new THREE.Vector2(hitPoint.x, hitPoint.z);
        pendingInteractRef.current = null;
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth || window.innerWidth;
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', clearKeys);
    document.addEventListener('visibilitychange', clearKeys);
    renderer.domElement.addEventListener('pointerdown', handleCanvasPointerDown);

    // Context loss safety
    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    // Animation loop (paced via afterDraw on software WebGL)
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;
    let walkPhase = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      const mode = sceneModeRef.current;
      const q = questRef.current;
      const isIndoor = mode === 'indoor';
      const world = isIndoor ? indoor : outdoor;

      // Reset camera gently when switching scene mode
      if (prevSceneModeRef.current !== mode) {
        prevSceneModeRef.current = mode;
        moveTargetRef.current = null;
        pendingInteractRef.current = null;
        if (isIndoor) {
          indoor.playerGroup.position.set(0, 0, 2.3);
          camera.position.set(0, 5.2, 9.2);
        } else {
          outdoor.playerGroup.position.set(0, 0, -1.6);
          camera.position.set(0, 5.2, 6.2);
        }
      }

      // Compute movement input
      let mx = 0;
      let mz = 0;
      if (!pausedRef.current) {
        if (keys.has('w') || keys.has('arrowup')) mz -= 1;
        if (keys.has('s') || keys.has('arrowdown')) mz += 1;
        if (keys.has('a') || keys.has('arrowleft')) mx -= 1;
        if (keys.has('d') || keys.has('arrowright')) mx += 1;

        if (Math.abs(virtualMoveRef.current.x) > 0.1 || Math.abs(virtualMoveRef.current.z) > 0.1) {
          mx = virtualMoveRef.current.x;
          mz = virtualMoveRef.current.z;
          moveTargetRef.current = null;
          pendingInteractRef.current = null;
        }

        if (mx === 0 && mz === 0 && moveTargetRef.current) {
          const dx = moveTargetRef.current.x - world.playerGroup.position.x;
          const dz = moveTargetRef.current.y - world.playerGroup.position.z;
          const dist = Math.hypot(dx, dz);
          if (dist > 0.35) {
            mx = dx / dist;
            mz = dz / dist;
            if (pendingInteractRef.current) {
              const targetItem = world.interactables.find((i) => i.id === pendingInteractRef.current);
              if (targetItem && Math.hypot(targetItem.position.x - world.playerGroup.position.x, targetItem.position.z - world.playerGroup.position.z) < targetItem.radius - 0.15) {
                const fireId = pendingInteractRef.current;
                pendingInteractRef.current = null;
                moveTargetRef.current = null;
                onInteractRef.current(fireId);
              }
            }
          } else {
            moveTargetRef.current = null;
            if (pendingInteractRef.current) {
              const fireId = pendingInteractRef.current;
              pendingInteractRef.current = null;
              onInteractRef.current(fireId);
            }
          }
        }
      }

      const len = Math.hypot(mx, mz);
      if (len > 0.01) {
        const speed = isIndoor ? 4.2 : 5.2;
        const nx = world.playerGroup.position.x + (mx / Math.max(1, len)) * speed * dt;
        const nz = world.playerGroup.position.z + (mz / Math.max(1, len)) * speed * dt;
        const resolved = resolveWalkPosition(
          world.playerGroup.position.x,
          world.playerGroup.position.z,
          nx,
          nz,
          0.42,
          world.bounds,
          world.colliders
        );
        world.playerGroup.position.set(resolved.x, 0, resolved.z);
        walkPhase += dt * 11;
        // Subtle sprite flip for horizontal walking feel
        if (Math.abs(mx) > 0.12) {
          world.playerSprite.scale.x = mx < 0 ? -Math.abs(world.playerSprite.scale.x) : Math.abs(world.playerSprite.scale.x);
        }
      } else {
        walkPhase = 0;
      }

      // Gentle bounce bob while moving
      const spriteBaseY = isIndoor ? 1.01 : 0.99;
      world.playerSprite.position.y = spriteBaseY + (len > 0.01 ? Math.abs(Math.sin(walkPhase)) * 0.14 : Math.sin(elapsed * 2.2) * 0.025);

      // Scene-specific ambient animations
      if (isIndoor) {
        indoor.fireplaceLight.intensity = 4.2 + Math.sin(elapsed * 9) * 0.55;
        indoor.flameMeshes.forEach((fl, i) => {
          fl.scale.y = 0.9 + Math.sin(elapsed * 12 + i * 2) * 0.22;
        });
        indoor.cakeFlames.forEach((fl, i) => {
          fl.visible = !q.blewCandles;
          fl.scale.y = 0.9 + Math.sin(elapsed * 14 + i) * 0.25;
        });
        const rMarker = indoor.interactables.find((i) => i.id === 'rosyid')?.marker;
        if (rMarker) {
          rMarker.visible = !q.talkedToRosyid || !q.readScroll;
          rMarker.position.y = 2.35 + Math.sin(elapsed * 4) * 0.08;
        }
        const cMarker = indoor.interactables.find((i) => i.id === 'cake')?.marker;
        if (cMarker) {
          cMarker.visible = !q.blewCandles && q.readScroll;
          cMarker.position.y = 1.85 + Math.sin(elapsed * 4 + 1) * 0.08;
        }

        _targetCam.set(
          THREE.MathUtils.clamp(world.playerGroup.position.x * 0.32, -1.6, 1.6),
          4.8,
          8.6
        );
        _lookAt.set(THREE.MathUtils.clamp(world.playerGroup.position.x * 0.38, -1.4, 1.4), 1.0, -0.5);
      } else {
        outdoor.skyUniforms.uTime.value = elapsed;
        outdoor.keyMesh.visible = !q.hasKey;
        outdoor.keyMesh.rotation.y = elapsed * 2.0;
        outdoor.keyMesh.position.y = 1.38 + Math.sin(elapsed * 3.5) * 0.1;

        const mbMarker = outdoor.interactables.find((i) => i.id === 'mailbox')?.marker;
        if (mbMarker) {
          mbMarker.visible = !q.readMailbox;
          mbMarker.position.y = 2.1 + Math.sin(elapsed * 4) * 0.1;
        }
        const kMarker = outdoor.interactables.find((i) => i.id === 'key_stall')?.marker;
        if (kMarker) {
          kMarker.visible = q.readMailbox && !q.hasKey;
          kMarker.position.y = 2.35 + Math.sin(elapsed * 4 + 0.8) * 0.1;
        }

        // Gentle chicken wander
        outdoor.chickenGroup.position.x = 2.2 + Math.sin(elapsed * 0.45) * 1.1;
        outdoor.chickenGroup.position.z = 3.8 + Math.cos(elapsed * 0.35) * 0.65;

        // Chimney smoke drift
        outdoor.smokePuffs.forEach((puff, i) => {
          const cycle = (elapsed * 0.55 + i * 0.25) % 1;
          puff.position.y = 6.2 + cycle * 2.6;
          puff.position.x = -2.5 + cycle * 0.7;
          const sc = 0.7 + cycle * 1.25;
          puff.scale.set(sc, sc, sc);
          (puff.material as THREE.MeshStandardMaterial).opacity = (1 - cycle) * 0.42;
        });

        // Fireflies drift
        outdoor.fireflies.position.y = Math.sin(elapsed * 0.6) * 0.22;
        outdoor.fireflies.rotation.y = Math.sin(elapsed * 0.1) * 0.08;

        // Water shimmer
        (outdoor.waterMesh.material as THREE.MeshStandardMaterial).emissiveIntensity =
          0.32 + Math.sin(elapsed * 2.2) * 0.08;

        _targetCam.set(
          THREE.MathUtils.clamp(world.playerGroup.position.x * 0.72, -5.8, 7.6),
          5.5,
          world.playerGroup.position.z + 9.8
        );
        _lookAt.set(
          THREE.MathUtils.clamp(world.playerGroup.position.x * 0.82, -5.8, 8.2),
          1.5,
          world.playerGroup.position.z - 2.4
        );
      }

      const damp = 1 - Math.exp(-6.5 * dt);
      camera.position.lerp(_targetCam, damp);
      camera.lookAt(_lookAt);

      renderer.render(world.scene, camera);

      // Update projected interactable hint badge at ~12Hz
      if (now - lastHintTime > 85) {
        lastHintTime = now;
        const nearest = pausedRef.current ? null : findNearest(world);
        if (nearest) {
          _vec3.copy(nearest.position);
          _vec3.y += 0.92;
          _vec3.project(camera);
          const inFront = _vec3.z >= -1 && _vec3.z <= 1;
          const cw = mountRef.current?.clientWidth || window.innerWidth;
          const ch = mountRef.current?.clientHeight || window.innerHeight;
          const sx = (_vec3.x * 0.5 + 0.5) * cw;
          const sy = (-_vec3.y * 0.5 + 0.5) * ch;
          lastNearestId = nearest.id;
          onHintChangeRef.current({
            id: nearest.id,
            label: nearest.label,
            actionText: nearest.actionText,
            screenX: sx,
            screenY: Math.max(82, sy),
            visible: inFront,
          });
        } else if (lastNearestId !== null) {
          lastNearestId = null;
          onHintChangeRef.current(null);
        }
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', clearKeys);
      document.removeEventListener('visibilitychange', clearKeys);
      renderer.domElement.removeEventListener('pointerdown', handleCanvasPointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      outdoor.dispose();
      indoor.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [virtualMoveRef]);

  return (
    <div
      ref={mountRef}
      data-testid="world-canvas"
      className="fixed inset-0 w-full h-full cursor-pointer select-none touch-none"
    />
  );
}
