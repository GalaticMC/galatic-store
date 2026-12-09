import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

const SKIN = '#c99a72';
const SKIN_DARK = '#b07f5b';
const HAIR = '#3a2614';
const SHIRT = '#00a6b8';
const SLEEVE = '#00909f';
const PANTS = '#3b3b8f';
const SHOES = '#454545';

/**
 * Blocky "Steve" style character built from boxes.
 * Base is at y = 0, total height ~3.9 units.
 */
export default function Steve({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  waving = false,
  talking = false,
}) {
  const bob = useRef();
  const head = useRef();
  const armL = useRef();
  const armR = useRef();
  const legL = useRef();
  const legR = useRef();
  const time = useRef(0);

  useFrame((state, delta) => {
    const p = state.pointer || { x: 0, y: 0 };
    time.current += delta;
    const t = time.current;

    if (bob.current) {
      bob.current.position.y = Math.sin(t * 2.2) * 0.045;
      bob.current.rotation.z = Math.sin(t * 1.1) * 0.012;
    }

    if (head.current) {
      head.current.rotation.y = Math.sin(t * 0.7) * 0.12 + p.x * 0.35;
      head.current.rotation.x =
        -p.y * 0.18 + (talking ? Math.sin(t * 15) * 0.055 : 0);
      head.current.rotation.z = Math.sin(t * 0.9) * 0.03;
    }

    const swing = Math.sin(t * 2.2) * 0.22;

    if (armR.current) {
      if (waving) {
        armR.current.rotation.z = -2.55 + Math.sin(t * 7.5) * 0.22;
        armR.current.rotation.x = -0.15;
      } else {
        armR.current.rotation.z = -0.06;
        armR.current.rotation.x = swing;
      }
    }
    if (armL.current) {
      armL.current.rotation.z = 0.06;
      armL.current.rotation.x = -swing;
    }
    if (legL.current) legL.current.rotation.x = swing;
    if (legR.current) legR.current.rotation.x = -swing;
  });

  return (
    <group ref={bob} position={position} rotation={rotation} scale={scale}>
      {/* Legs */}
      <group ref={legL} position={[-0.26, 1.4, 0]}>
        <mesh position={[0, -0.5, 0]} castShadow>
          <boxGeometry args={[0.5, 1, 0.5]} />
          <meshStandardMaterial color={PANTS} roughness={0.85} />
        </mesh>
        <mesh position={[0, -1.2, 0.02]} castShadow>
          <boxGeometry args={[0.52, 0.42, 0.58]} />
          <meshStandardMaterial color={SHOES} roughness={0.7} />
        </mesh>
      </group>
      <group ref={legR} position={[0.26, 1.4, 0]}>
        <mesh position={[0, -0.5, 0]} castShadow>
          <boxGeometry args={[0.5, 1, 0.5]} />
          <meshStandardMaterial color={PANTS} roughness={0.85} />
        </mesh>
        <mesh position={[0, -1.2, 0.02]} castShadow>
          <boxGeometry args={[0.52, 0.42, 0.58]} />
          <meshStandardMaterial color={SHOES} roughness={0.7} />
        </mesh>
      </group>

      {/* Body */}
      <mesh position={[0, 2.15, 0]} castShadow>
        <boxGeometry args={[1, 1.5, 0.52]} />
        <meshStandardMaterial color={SHIRT} roughness={0.75} />
      </mesh>

      {/* Arms, pivoted at the shoulder */}
      <group ref={armL} position={[-0.73, 2.72, 0]}>
        <mesh position={[0, -0.32, 0]} castShadow>
          <boxGeometry args={[0.44, 0.64, 0.5]} />
          <meshStandardMaterial color={SLEEVE} roughness={0.75} />
        </mesh>
        <mesh position={[0, -1.08, 0]} castShadow>
          <boxGeometry args={[0.42, 0.9, 0.46]} />
          <meshStandardMaterial color={SKIN} roughness={0.8} />
        </mesh>
      </group>
      <group ref={armR} position={[0.73, 2.72, 0]}>
        <mesh position={[0, -0.32, 0]} castShadow>
          <boxGeometry args={[0.44, 0.64, 0.5]} />
          <meshStandardMaterial color={SLEEVE} roughness={0.75} />
        </mesh>
        <mesh position={[0, -1.08, 0]} castShadow>
          <boxGeometry args={[0.42, 0.9, 0.46]} />
          <meshStandardMaterial color={SKIN} roughness={0.8} />
        </mesh>
      </group>

      {/* Head, pivoted at the neck */}
      <group ref={head} position={[0, 2.9, 0]}>
        <mesh position={[0, 0.5, 0]} castShadow>
          <boxGeometry args={[1.04, 1, 1]} />
          <meshStandardMaterial color={SKIN} roughness={0.8} />
        </mesh>

        {/* Hair */}
        <mesh position={[0, 1.02, 0]}>
          <boxGeometry args={[1.08, 0.16, 1.06]} />
          <meshStandardMaterial color={HAIR} roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.55, -0.53]}>
          <boxGeometry args={[1.06, 0.95, 0.08]} />
          <meshStandardMaterial color={HAIR} roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.87, 0.5]}>
          <boxGeometry args={[1.06, 0.2, 0.06]} />
          <meshStandardMaterial color={HAIR} roughness={0.95} />
        </mesh>

        {/* Face */}
        <mesh position={[-0.22, 0.6, 0.515]}>
          <boxGeometry args={[0.24, 0.2, 0.03]} />
          <meshStandardMaterial color="#f8f8f8" roughness={0.4} />
        </mesh>
        <mesh position={[0.22, 0.6, 0.515]}>
          <boxGeometry args={[0.24, 0.2, 0.03]} />
          <meshStandardMaterial color="#f8f8f8" roughness={0.4} />
        </mesh>
        <mesh position={[-0.18, 0.6, 0.535]}>
          <boxGeometry args={[0.11, 0.16, 0.03]} />
          <meshStandardMaterial color="#2a5a8a" roughness={0.4} />
        </mesh>
        <mesh position={[0.18, 0.6, 0.535]}>
          <boxGeometry args={[0.11, 0.16, 0.03]} />
          <meshStandardMaterial color="#2a5a8a" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.46, 0.518]}>
          <boxGeometry args={[0.13, 0.16, 0.05]} />
          <meshStandardMaterial color={SKIN_DARK} roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.32, 0.518]}>
          <boxGeometry args={[0.3, 0.07, 0.03]} />
          <meshStandardMaterial color="#6d4a33" roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
}
