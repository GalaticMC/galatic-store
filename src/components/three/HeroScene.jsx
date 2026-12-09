import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import Steve from './Steve';

function FloatingCube({ position, size = 0.5, color, speed = 1, offset = 0 }) {
  const mesh = useRef();

  useFrame((_, delta) => {
    if (!mesh.current) return;
    mesh.current.rotation.x += delta * 0.25 * speed;
    mesh.current.rotation.y += delta * 0.35 * speed;
    mesh.current.position.y =
      position[1] + Math.sin(performance.now() * 0.0009 * speed + offset) * 0.22;
  });

  return (
    <mesh ref={mesh} position={position}>
      <boxGeometry args={[size, size, size]} />
      <meshStandardMaterial color={color} roughness={0.5} metalness={0.15} />
    </mesh>
  );
}

function Crystal({ position, color, scale = 1 }) {
  const mesh = useRef();

  useFrame((_, delta) => {
    if (!mesh.current) return;
    mesh.current.rotation.y += delta * 0.6;
    mesh.current.position.y =
      position[1] + Math.sin(performance.now() * 0.0013) * 0.12;
  });

  return (
    <mesh ref={mesh} position={position} scale={scale}>
      <octahedronGeometry args={[0.42, 0]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.7}
        roughness={0.2}
        metalness={0.4}
      />
    </mesh>
  );
}

function Tree({ position, dark }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.55, 0]} castShadow>
        <boxGeometry args={[0.32, 1.1, 0.32]} />
        <meshStandardMaterial color={dark ? '#4a3320' : '#7c5230'} roughness={1} />
      </mesh>
      <mesh position={[0, 1.45, 0]} castShadow>
        <boxGeometry args={[1.15, 0.85, 1.15]} />
        <meshStandardMaterial color={dark ? '#0f6b57' : '#34a853'} roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.95, 0]} castShadow>
        <boxGeometry args={[0.75, 0.55, 0.75]} />
        <meshStandardMaterial color={dark ? '#12806a' : '#46c264'} roughness={0.9} />
      </mesh>
    </group>
  );
}

function World({ dark }) {
  const pointer = useRef({ x: 0, y: 0 });
  const ring = useRef();

  useEffect(() => {
    const onMove = (event) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useFrame((state, delta) => {
    const camera = state.camera;
    const ease = Math.min(1, delta * 2.2);
    const sway = Math.sin(state.clock.elapsedTime * 0.28) * 0.35;
    const targetX = pointer.current.x * 0.9 + sway;
    const targetY = 3.2 + -pointer.current.y * 0.4;

    camera.position.x += (targetX - camera.position.x) * ease;
    camera.position.y += (targetY - camera.position.y) * ease;
    camera.lookAt(0, 2.15, 0);

    if (ring.current) ring.current.rotation.z += delta * 0.08;
  });

  const rocks = useMemo(
    () => [
      { position: [-2.4, 2.6, -1.4], size: 0.5, speed: 1.1, offset: 0 },
      { position: [2.5, 3.1, -1.9], size: 0.42, speed: 0.8, offset: 2 },
      { position: [2, 1.9, 0.6], size: 0.3, speed: 1.4, offset: 4 },
      { position: [-2.1, 1.7, 1.2], size: 0.34, speed: 1, offset: 1 },
      { position: [2.9, 4.2, -0.6], size: 0.24, speed: 1.6, offset: 3 },
      { position: [-2.9, 4, -0.2], size: 0.28, speed: 1.2, offset: 5 },
    ],
    []
  );

  const grass = dark ? '#0e5f4b' : '#16a34a';
  const grassTop = dark ? '#16795e' : '#22c55e';
  const dirt = dark ? '#0a2a34' : '#9c6b43';
  const dirtDark = dark ? '#08222b' : '#7d5333';

  return (
    <>
      <ambientLight intensity={dark ? 0.75 : 0.6} />
      <hemisphereLight
        intensity={dark ? 0.5 : 0.55}
        color={dark ? '#7fe9ff' : '#ffffff'}
        groundColor={dark ? '#0a2a34' : '#c9b8a0'}
      />
      <directionalLight
        position={[4, 7, 5]}
        intensity={dark ? 2 : 2.6}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[0, 2, 4]} intensity={dark ? 12 : 6} color="#00ffff" distance={12} />
      <pointLight position={[-3, 3, -2]} intensity={dark ? 8 : 4} color="#4f9dff" distance={10} />
      <pointLight position={[3, 1.5, 2]} intensity={dark ? 10 : 2} color="#a855f7" distance={9} />

      {/* Floating island */}
      <group position={[0, -0.05, 0]}>
        <mesh position={[0, 0.1, 0]} receiveShadow>
          <cylinderGeometry args={[2.85, 2.85, 0.24, 8]} />
          <meshStandardMaterial color={grassTop} roughness={0.95} />
        </mesh>
        <mesh position={[0, -0.05, 0]} receiveShadow>
          <cylinderGeometry args={[2.85, 2.85, 0.12, 8]} />
          <meshStandardMaterial color={grass} roughness={0.95} />
        </mesh>
        <mesh position={[0, -0.9, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.85, 1.7, 1.7, 8]} />
          <meshStandardMaterial color={dirt} roughness={1} />
        </mesh>
        <mesh position={[0, -1.85, 0]}>
          <cylinderGeometry args={[1.7, 0.25, 0.7, 8]} />
          <meshStandardMaterial color={dirtDark} roughness={1} />
        </mesh>

        {/* Neon rings around the island */}
        <mesh ref={ring} rotation={[Math.PI / 2, 0, 0]} position={[0, -0.35, 0]}>
          <torusGeometry args={[3.5, 0.018, 6, 96]} />
          <meshBasicMaterial color="#00ffff" transparent opacity={dark ? 0.75 : 0.45} />
        </mesh>
        <mesh rotation={[Math.PI / 2.35, 0.25, 0.15]} position={[0, -0.55, 0]}>
          <torusGeometry args={[3.95, 0.012, 6, 96]} />
          <meshBasicMaterial color="#00ffff" transparent opacity={dark ? 0.35 : 0.22} />
        </mesh>
      </group>

      <Tree position={[-1.85, 0.2, -1.1]} dark={dark} />
      <Tree position={[1.7, 0.2, -1.7]} dark={dark} />

      {/* Small blocks on the ground */}
      <mesh position={[1.75, 0.35, 0.9]} castShadow>
        <boxGeometry args={[0.5, 0.5, 0.5]} />
        <meshStandardMaterial color={grass} roughness={0.9} />
      </mesh>
      <mesh position={[-1.55, 0.3, 1.35]} castShadow>
        <boxGeometry args={[0.4, 0.4, 0.4]} />
        <meshStandardMaterial color={dirt} roughness={1} />
      </mesh>

      <Crystal position={[2.2, 1.1, -0.4]} color="#00ffff" scale={1} />
      <Crystal position={[-2.4, 1.4, 0.4]} color="#38bdf8" scale={0.7} />

      {rocks.map((rock, index) => (
        <FloatingCube
          key={index}
          position={rock.position}
          size={rock.size}
          speed={rock.speed}
          offset={rock.offset}
          color={index % 2 === 0 ? grass : dark ? '#2f7f9f' : '#a7d8e8'}
        />
      ))}

      {/* The guide */}
      <Steve position={[0, 0.22, 1.15]} scale={0.62} waving talking={false} />
    </>
  );
}

export function HeroScene({ dark }) {
  return (
    <Canvas
      camera={{ position: [0, 3, 7.4], fov: 42 }}
      dpr={[1, 1.8]}
      shadows="basic"
      gl={{ antialias: true, alpha: true }}
      style={{ pointerEvents: 'none' }}
    >
      <World dark={dark} />
    </Canvas>
  );
}

function GuideStage({ dark, talking }) {
  return (
    <>
      <ambientLight intensity={dark ? 1.1 : 1} />
      <directionalLight position={[3, 5, 4]} intensity={dark ? 3.4 : 2.8} />
      <pointLight position={[-3, 2, 3]} intensity={dark ? 18 : 7} color="#00ffff" distance={9} />
      <pointLight position={[3, 1, -2]} intensity={dark ? 12 : 3} color="#a855f7" distance={8} />
      <mesh position={[0, -0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.6, 32]} />
        <meshStandardMaterial color={dark ? '#0e2739' : '#d8eef3'} roughness={1} />
      </mesh>
      <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.62, 1.68, 48]} />
        <meshBasicMaterial color="#00ffff" transparent opacity={0.75} />
      </mesh>
      <mesh position={[0, -0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.9, 1.93, 48]} />
        <meshBasicMaterial color="#a855f7" transparent opacity={0.45} />
      </mesh>
      <Steve position={[0, 0, 0]} scale={0.62} waving talking={talking} />
    </>
  );
}

export function GuideScene({ dark, talking = false }) {
  return (
    <Canvas
      camera={{ position: [0, 2.4, 6.6], fov: 40 }}
      dpr={[1, 1.8]}
      gl={{ antialias: true, alpha: true }}
      style={{ pointerEvents: 'none' }}
      onCreated={({ camera }) => camera.lookAt(0, 1.7, 0)}
    >
      <GuideStage dark={dark} talking={talking} />
    </Canvas>
  );
}
