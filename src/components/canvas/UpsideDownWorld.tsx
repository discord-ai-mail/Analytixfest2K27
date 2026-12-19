import React, { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Float, Html, Line, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import * as THREE from 'three';
import { scrollState } from '../../store/scrollStore';
import { SketchfabModel } from './SketchfabModel';

interface CharacterTagProps {
  name: string;
  role: string;
  quote: string;
  accent?: 'red' | 'cyan' | 'amber';
  position?: [number, number, number];
}

const CharacterTag: React.FC<CharacterTagProps> = ({
  name,
  role,
  quote,
  accent = 'red',
  position = [0, 2.7, 0],
}) => {
  const borderClass =
    accent === 'cyan'
      ? 'border-[#00F0FF] text-[#00F0FF]'
      : accent === 'amber'
      ? 'border-amber-400 text-amber-300'
      : 'border-[#E71D36] text-[#E71D36]';

  return (
    <Html position={position} center distanceFactor={13} zIndexRange={[15, 0]}>
      <div className="pointer-events-none select-none w-52 bg-[#050508]/90 border border-white/20 px-3 py-2 backdrop-blur-md shadow-neon">
        <div className={`font-mono text-[9px] font-bold tracking-[0.2em] uppercase border-b pb-0.5 ${borderClass}`}>
          {role}
        </div>
        <div className="font-display text-xs font-black text-[#EBE6DC] mt-1 tracking-wide">
          {name}
        </div>
        <div className="font-mono text-[9px] italic text-[#8A8D93] mt-0.5 leading-tight">
          "{quote}"
        </div>
      </div>
    </Html>
  );
};

const StylizedHumanoid: React.FC<{
  shirtColor: string;
  pantsColor?: string;
  skinColor?: string;
  hairColor?: string;
  hasCap?: boolean;
  hasSailorHat?: boolean;
  leftArmRot?: [number, number, number];
  rightArmRot?: [number, number, number];
}> = ({
  shirtColor,
  pantsColor = '#161B26',
  skinColor = '#E8BEAC',
  hairColor = '#2B1B12',
  hasCap = false,
  hasSailorHat = false,
  leftArmRot = [0, 0, 0.2],
  rightArmRot = [0, 0, -0.2],
}) => {
  return (
    <group>
      <mesh position={[0, 1.65, 0]}>
        <sphereGeometry args={[0.21, 16, 16]} />
        <meshStandardMaterial color={skinColor} roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.74, -0.03]}>
        <sphereGeometry args={[0.22, 14, 14]} />
        <meshStandardMaterial color={hairColor} roughness={0.8} />
      </mesh>
      {hasCap && (
        <group position={[0, 1.82, 0.05]}>
          <mesh>
            <cylinderGeometry args={[0.22, 0.22, 0.12, 16]} />
            <meshStandardMaterial color="#F59E0B" />
          </mesh>
          <mesh position={[0, -0.04, 0.16]}>
            <boxGeometry args={[0.3, 0.03, 0.22]} />
            <meshStandardMaterial color="#1D4ED8" />
          </mesh>
        </group>
      )}
      {hasSailorHat && (
        <group position={[0, 1.86, 0]}>
          <mesh>
            <cylinderGeometry args={[0.23, 0.2, 0.16, 16]} />
            <meshStandardMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[0, -0.04, 0]}>
            <cylinderGeometry args={[0.21, 0.21, 0.04, 16]} />
            <meshStandardMaterial color="#1D4ED8" />
          </mesh>
        </group>
      )}
      <mesh position={[0, 1.12, 0]}>
        <boxGeometry args={[0.46, 0.68, 0.26]} />
        <meshStandardMaterial color={shirtColor} roughness={0.6} />
      </mesh>
      <group position={[-0.31, 1.38, 0]} rotation={leftArmRot}>
        <mesh position={[0, -0.26, 0]}>
          <capsuleGeometry args={[0.075, 0.42, 8, 8]} />
          <meshStandardMaterial color={shirtColor} />
        </mesh>
      </group>
      <group position={[0.31, 1.38, 0]} rotation={rightArmRot}>
        <mesh position={[0, -0.26, 0]}>
          <capsuleGeometry args={[0.075, 0.42, 8, 8]} />
          <meshStandardMaterial color={shirtColor} />
        </mesh>
      </group>
      <mesh position={[-0.12, 0.42, 0]}>
        <capsuleGeometry args={[0.09, 0.58, 8, 8]} />
        <meshStandardMaterial color={pantsColor} />
      </mesh>
      <mesh position={[0.12, 0.42, 0]}>
        <capsuleGeometry args={[0.09, 0.58, 8, 8]} />
        <meshStandardMaterial color={pantsColor} />
      </mesh>
    </group>
  );
};

const HawkinsNormalWorldAndEleven: React.FC = () => {
  const psychicRingsRef = useRef<THREE.Group>(null);
  const elevenGroupRef = useRef<THREE.Group>(null);
  const alarmLightRef = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (psychicRingsRef.current) {
      psychicRingsRef.current.rotation.z = t * 1.8;
      psychicRingsRef.current.scale.setScalar(1 + Math.sin(t * 5) * 0.08);
    }
    if (elevenGroupRef.current) {
      elevenGroupRef.current.position.y = -2.1 + Math.sin(t * 2.5) * 0.12;
    }
    if (alarmLightRef.current) {
      alarmLightRef.current.intensity = 6 + Math.sin(t * 3) * 2.5;
    }
  });
  
  return (
    <group>
      {[-12, -6, 0, 6, 12].map((zPos, idx) => (
        <group key={idx} position={[0, 5.2, zPos]}>
          <mesh>
            <boxGeometry args={[14, 0.25, 0.6]} />
            <meshStandardMaterial color="#D6D3CD" metalness={0.5} roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.15, 0]}>
            <boxGeometry args={[8.5, 0.08, 0.25]} />
            <meshBasicMaterial color="#E2F1FF" />
          </mesh>
          <pointLight
            position={[0, -0.5, 0]}
            color={zPos < -5 ? '#5d3636' : '#3b3f43'}
            intensity={zPos < -5 ? 8 : 6}
            distance={14}
          />
        </group>
      ))}

      {[-8, -2, 4, 10].map((zPos, i) => (
        <group key={i}>
          <mesh position={[-6.8, 1.2, zPos]}>
            <boxGeometry args={[0.4, 7.2, 5.2]} />
            <meshStandardMaterial color="#C8C6C0" roughness={0.35} metalness={0.2} />
          </mesh>
          <mesh position={[-6.55, 1.5, zPos]}>
            <boxGeometry args={[0.05, 2.4, 3.6]} />
            <meshStandardMaterial
              color="#243031"
              transparent
              opacity={0.22}
              emissive="#00F0FF"
              emissiveIntensity={0.3}
            />
          </mesh>
          <mesh position={[6.8, 1.2, zPos]}>
            <boxGeometry args={[0.4, 7.2, 5.2]} />
            <meshStandardMaterial color="#C8C6C0" roughness={0.35} metalness={0.2} />
          </mesh>
          <mesh position={[0, -2.22, zPos]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[13.2, 0.35]} />
            <meshBasicMaterial color={i === 0 ? '#433d3e' : '#F59E0B'} />
          </mesh>
        </group>
      ))}

      {[-1, 1].map((side, i) => (
        <group
          key={i}
          position={[side * 4.4, -1.4, -4]}
          rotation={[0, side * -0.4, 0]}
        >
          <mesh>
            <boxGeometry args={[2.2, 1.6, 1.2]} />
            <meshStandardMaterial color="#2C323D" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[-0.5, 0.35, 0.62]}>
            <planeGeometry args={[0.7, 0.5]} />
            <meshBasicMaterial color="#595e5f" />
          </mesh>
          <mesh position={[0.5, 0.35, 0.62]}>
            <planeGeometry args={[0.7, 0.5]} />
            <meshBasicMaterial color="#644d50" />
          </mesh>
          <Html position={[0, 1.3, 0]} center distanceFactor={14}>
            <div className="pointer-events-none bg-black/85 border border-amber-400/70 px-2.5 py-1 font-mono text-[9px] text-amber-300 whitespace-nowrap">
              {side === -1
                ? 'HAWKINS LAB NORMAL WORLD [1983]'
                : 'WARNING: RIFT BREACH DETECTED'}
            </div>
          </Html>
        </group>
      ))}

      <SketchfabModel
        url="/models/eleven.glb"
        idleAnimation="Idle"
        hoverAnimation="Interrupt_02"
        scale={0.02}
        position={[0, -2, -6]}
        rotation={[0, Math.PI, 0]}
        fallback={
          <StylizedHumanoid
            shirtColor="#D6D3D1"
            pantsColor="#E8BEAC"
            hairColor="#3D2B1F"
            leftArmRot={[-1.35, 0, 0.35]}
            rightArmRot={[-1.35, 0, -0.35]}
          />
        }
      />

      <group ref={elevenGroupRef} position={[0, -2.1, -10.5]} rotation={[-1, Math.PI, 0]}>
        <group ref={psychicRingsRef} position={[0, 1.45, 2.2]}>
          {[1.1, 1.8, 2.6].map((radius, idx) => (
            <mesh key={idx} position={[0, 0, idx * 0.9]}>
              {/* <torusGeometry args={[radius, 0.03, 12, 48]} /> */}
              {/* <meshBasicMaterial
                color={idx % 2 === 0 ? '#E71D36' : '#00F0FF'}
                transparent
                opacity={0.75}
              /> */}
            </mesh>
          ))}
        </group>

        <pointLight
          ref={alarmLightRef}
          position={[0, 2.2, -1]}
          color="#422428"
          intensity={16}
          distance={14}
        />

        <CharacterTag
          name="JANE 'ELEVEN' HOPPER (011)"
          role="SUBJECT 011 OPENING THE GATE"
          quote="Friends don't lie. I opened it."
          accent="red"
          position={[0, 2.65, 0]}
        />
      </group>
    </group>
  );
};

const riftVertexShader = `
  varying vec2 vUv;
  varying vec3 vPos;
  uniform float uTime;
  void main() {
    vUv = uv;
    vec3 pos = position;
    float wave = sin(pos.y * 2.5 + uTime * 2.2) * 0.18 + cos(pos.x * 3.0 - uTime * 1.7) * 0.15;
    pos.z += wave;
    vPos = pos;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const riftFragmentShader = `
  varying vec2 vUv;
  varying vec3 vPos;
  uniform float uTime;
  uniform float uHoverBoost;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

 void main() {
    vec2 centered = vUv * 2.0 - 1.0;
    float n = noise(vec2(centered.y * 6.0, uTime * 0.6)) * 0.30
            + noise(vec2(centered.y * 14.0, -uTime * 1.1)) * 0.12;
    float crackWidth = (1.0 - abs(centered.y) * 0.88) * (0.20 + n * 0.7);
    float dist = abs(centered.x + (n - 0.22) * 0.45);

    float core = smoothstep(crackWidth, 0.0, dist);
    float rim = smoothstep(crackWidth + 0.32, crackWidth * 0.35, dist) - core;
    float verticalFade = smoothstep(1.0, 0.18, abs(centered.y));

    // Muted Midnight Slate + Crimson palette (no HDR blow-out on scroll)
    float hoverScale = 1.0 + uHoverBoost * 0.12;
    vec3 crimson = vec3(0.36, 0.11, 0.19) * hoverScale;
    vec3 electricBlue = vec3(0.14, 0.30, 0.48) * 0.45;
    vec3 hotCore = vec3(0.28, 0.46, 0.56) * 0.62;

    // Rare, soft lightning instead of constant strobe
    float sparkNoise = noise(vec2(centered.y * 12.0, uTime * 1.8));
    float lightning = smoothstep(0.88, 0.96, sparkNoise) * rim * 0.22;

    vec3 color = mix(crimson * rim * 0.85, hotCore, core * 0.7) + electricBlue * lightning;

    float alpha = clamp((core * 0.55 + rim * 0.45) * verticalFade, 0.0, 0.72);
    gl_FragColor = vec4(color, alpha);
  }
`;

const DimensionalRiftGate: React.FC = () => {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const outerRingRef = useRef<THREE.Group>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uHoverBoost: { value: 0 },
    }),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = t;
      matRef.current.uniforms.uHoverBoost.value = scrollState.hoveredEventId ? 1.2 : 0.0;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = Math.sin(t * 0.3) * 0.08;
    }
  });

  return (
    <group position={[0, 1.5, -16]}>
      <mesh>
        <planeGeometry args={[9.5, 14, 64, 64]} />
        <shaderMaterial
          ref={matRef}
          vertexShader={riftVertexShader}
          fragmentShader={riftFragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>

     
    //   {/* <group ref={outerRingRef}>
    //     {Array.from({ length: 12 }).map((_, i) => {
    //       const angle = (i / 12) * Math.PI * 2;
    //       const rx = Math.cos(angle) * 3.8;
    //       const ry = Math.sin(angle) * 5.6;
    //       return (
    //         <mesh
    //           key={i}
    //           position={[rx, ry, (i % 2 === 0 ? 1 : -1) * 0.5]}
    //           rotation={[angle * 0.3, angle, i * 0.5]}
    //         >
    //           <torusKnotGeometry args={[0.45, 0.08, 48, 8, 2, 3]} />
    //           <meshStandardMaterial
    //             color="#090b10"
    //             emissive="#E71D36"
    //             emissiveIntensity={0.4}
    //             roughness={0.2}
    //             metalness={0.4}
    //           />
    //         </mesh>
    //       );
    //     })}
    //   </group> */}

    //   <pointLight color="#E71D36" intensity={18} distance={28} decay={2} />
    //   <pointLight color="#00F0FF" position={[0, 2, 1.5]} intensity={6} distance={15} decay={2} />
    // </group>
  );
};

const VecnaHenryCreelSanctum: React.FC = () => {
  const vecnaRef = useRef<THREE.Group>(null);

  const vineTendrils = useMemo(() => {
    return [
      [[-5, 5, -2], [-2, 2.5, -0.5], [0, 1.4, 0]],
      [[5, 5, -2], [2, 2.5, -0.5], [0, 1.4, 0]],
      [[-4, -2, -1], [-1.5, 0.5, -0.2], [0, 1.1, 0]],
      [[4, -2, -1], [1.5, 0.5, -0.2], [0, 1.1, 0]],
    ].map((pts) =>
      new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2]))).getPoints(20)
    );
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (vecnaRef.current) {
      vecnaRef.current.position.y = 0.5 + Math.sin(t * 1.4) * 0.22;
    }
  });

  return (
    <group position={[4.2, -0.2, -40]} rotation={[0, -0.35, 0]}>
      {/* {vineTendrils.map((pts, i) => (
        <Line key={i} points={pts} color="#E71D36" lineWidth={3.5} />
      ))} */}

      <SketchfabModel
        url="/models/vecna.glb"
        idleAnimation="Idle"
        hoverAnimation="K42_Destroy_Wall"
        scale={1.3}
        position={[0, 0, 0]}
        fallback={
          <StylizedHumanoid
            shirtColor="#4A0E17"
            pantsColor="#2D070C"
            skinColor="#6E1D27"
            hairColor="#3B0A11"
            leftArmRot={[-1.1, 0.3, 0.4]}
            rightArmRot={[0.2, 0, -0.5]}
          />
        }
      />

      <group ref={vecnaRef}>
        <mesh position={[-0.07, 1.67, 0.2]}>
          <sphereGeometry args={[0.03, 8, 8]} />
          <meshBasicMaterial color="#00F0FF" />
        </mesh>
        <mesh position={[0.07, 1.67, 0.2]}>
          <sphereGeometry args={[0.03, 8, 8]} />
          <meshBasicMaterial color="#00F0FF" />
        </mesh>

        <CharacterTag
          name="HENRY CREEL 001 VECNA"
          role="ARCHITECT OF THE HIVE MIND"
          quote="It is time. Your suffering is almost at an end."
          accent="red"
          position={[0, 1, 0]}
        />
      </group>
      <pointLight color="#E71D36" intensity={12} distance={14} position={[0, 2, 1.5]} />
    </group>
  );
};

const MaxLucasDustinSteveScene: React.FC = () => {
  const maxFloatRef = useRef<THREE.Group>(null);
  const steveBatRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (maxFloatRef.current) {
      maxFloatRef.current.position.y = 2.6 + Math.sin(t * 1.8) * 0.25;
    }
    if (steveBatRef.current) {
      steveBatRef.current.rotation.z = Math.sin(t * 3) * 0.15;
    }
  });

  return (
    <group position={[0, -2.2, -62]}>
      <SketchfabModel
        url="/models/max.glb"
        idleAnimation="Idle"
        hoverAnimation=""
        scale={1.3}
        position={[-3.4, 2.6, 0]}
        fallback={
          <StylizedHumanoid
            shirtColor="#2563EB"
            pantsColor="#1E3A8A"
            hairColor="#C2410C"
            leftArmRot={[0, 0, 0.65]}
            rightArmRot={[0, 0, -0.65]}
          />
        }
      />
      <group ref={maxFloatRef} position={[-3.4, 2.6, 0]} rotation={[0.25, 0.3, 0]}>
        <mesh position={[0, 1.2, -0.3]}>
          <torusGeometry args={[1.25, 0.02, 12, 48]} />
          <meshBasicMaterial color="#00F0FF" />
        </mesh>
        <pointLight color="#00F0FF" intensity={10} distance={12} />
        <CharacterTag
          name="MAX MAYFIELD"
          role="RUNNING UP THAT HILL TRANCE"
          quote="Kate Bush on repeat—keep the portal open!"
          accent="cyan"
          position={[0, 2.55, 0]}
        />
      </group>

      <SketchfabModel
        url="/models/lucas.glb"
        idleAnimation="Idle"
        hoverAnimation=""
        scale={1.3}
        position={[-3.1, 0, 1.4]}
        rotation={[0, 3.4, 0]}
        fallback={
          <StylizedHumanoid
            shirtColor="#991B1B"
            pantsColor="#1F2937"
            skinColor="#5C3A21"
            hairColor="#111111"
            leftArmRot={[-2.2, 0, 0.2]}
            rightArmRot={[-1.8, 0, -0.2]}
          />
        }
      />
      <group position={[-3.6, 0, 1.4]} rotation={[0, 5, 0]}>
        <CharacterTag
          name="LUCAS SINCLAIR"
          role="RANGER HAWKINS PARTY"
          quote="Max! Stay with me, I've got you!"
          accent="amber"
          position={[0, 6, 0]}
        />
      </group>

      <SketchfabModel
        url="/models/dustin.glb"
        idleAnimation="Idle"
        hoverAnimation="IdleMenu_Interrupt_01"
        scale={0.013}
        position={[3.2, 0, 1.2]}
        rotation={[0, -0.45, 0]}
        fallback={
          <StylizedHumanoid
            shirtColor="#15803D"
            pantsColor="#1E293B"
            hairColor="#3B2314"
            hasCap={true}
            leftArmRot={[-0.8, 0, 0.2]}
            rightArmRot={[-0.9, 0, -0.2]}
          />
        }
      />
      <group position={[3.2, 0, 1.2]} rotation={[0, -0.45, 0]}>
        <CharacterTag
          name="DUSTIN HENDERSON"
          role="BARD CEREBRO OPERATOR"
          quote="Never Ending Story! Do you copy, Suzie?!"
          accent="cyan"
          position={[0, 2.7, 0]}
        />
      </group>

      <SketchfabModel
        url="/models/steve.glb"
        idleAnimation="Idle"
        hoverAnimation=""
        scale={1.2}
        position={[4.5, 0, -1.5]}
        rotation={[0, -0.6, 0]}
        fallback={
          <StylizedHumanoid
            shirtColor="#1D4ED8"
            pantsColor="#1E293B"
            hairColor="#29170B"
            hasSailorHat={true}
            rightArmRot={[-1.2, 0, -0.4]}
          />
        }
      />
      <group ref={steveBatRef} position={[4.5, 0, -1.5]} rotation={[0, -0.6, 0]}>
        <group position={[0.48, 1.35, 0.45]} rotation={[0.7, 0, -0.3]}>
          <mesh>
            <cylinderGeometry args={[0.045, 0.025, 0.95, 12]} />
            <meshStandardMaterial color="#B45309" />
          </mesh>
        </group>
        <CharacterTag
          name="STEVE 'THE HAIR' HARRINGTON"
          role="BABYSITTER BATMAN"
          quote="Always the goddamn babysitter!"
          accent="red"
          position={[0, 2.5, 0]}
        />
      </group>
    </group>
  );
};

const DemogorgonDemodogsAndHunters: React.FC = () => {
  const demogorgonRef = useRef<THREE.Group>(null);
  const demodog1Ref = useRef<THREE.Group>(null);
  const demodog2Ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (demogorgonRef.current) {
      demogorgonRef.current.rotation.y = 0.4 + Math.sin(t * 2.2) * 0.2;
      demogorgonRef.current.position.y = -2.2 + Math.abs(Math.sin(t * 3)) * 0.18;
    }
    if (demodog1Ref.current) {
      demodog1Ref.current.position.z = -80 + Math.sin(t * 2.5) * 1.6;
    }
    if (demodog2Ref.current) {
      demodog2Ref.current.position.z = -90 + Math.cos(t * 2.8) * 1.6;
    }
  });

  const PetalHead: React.FC<{ scale?: number }> = ({ scale = 1 }) => (
    <group scale={scale}>
      {Array.from({ length: 5 }).map((_, i) => {
        const angle = (i / 5) * Math.PI * 2;
        return (
          <group key={i} rotation={[0, 0, angle]}>
            <mesh position={[0, 0.28, 0.08]} rotation={[0.45, 0, 0]}>
              <coneGeometry args={[0.16, 0.45, 8]} />
              <meshStandardMaterial
                color="#7F1D1D"
                emissive="#E71D36"
                emissiveIntensity={0.35}
                roughness={0.4}
              />
            </mesh>
          </group>
        );
      })}
      <mesh>
        <sphereGeometry args={[0.14, 12, 12]} />
        <meshBasicMaterial color="#E71D36" />
      </mesh>
    </group>
  );

  return (
    <group>
      <SketchfabModel
        url="/models/demogorgon.glb"
        idleAnimation="Idle"
        hoverAnimation="Roar"
        scale={0.3}
        position={[-4.2, -2.2, -76]}
        // fallback={
        //   <StylizedHumanoid
        //     shirtColor="#374151"
        //     pantsColor="#1F2937"
        //     skinColor="#4B5563"
        //     hairColor="#7F1D1D"
        //     leftArmRot={[-0.9, 0, 0.5]}
        //     rightArmRot={[-0.9, 0, -0.5]}
        //   />
        // }
      />

      <group ref={demogorgonRef} position={[-4.2, -2.2, -76]} scale={[1.35, 1.35, 1.35]}>
        {/* <group position={[0, 1.72, 0.15]}>
          <PetalHead scale={1.15} />
        </group> */}
        <pointLight color="#E71D36" intensity={10} distance={10} position={[0, 2, 1]} />
        <CharacterTag
          name="THE DEMOGORGON"
          role="APEX PREDATOR UPSIDE DOWN"
          quote="BLOOD-CURDLING SHRIEK"
          accent="red"
          position={[0, 2.55, 0]}
        />
      </group>

      {[demodog1Ref, demodog2Ref].map((ref, idx) => (
        <group
          key={idx}
          ref={ref}
          position={[idx === 0 ? 3.8 : -3.8, -2.15, idx === 0 ? -80 : -90]}
          rotation={[0, idx === 0 ? -0.5 : 0.5, 0]}
        >
          <SketchfabModel
            url="/models/demodog.glb"
            idleAnimation="Idle"
            hoverAnimation="Action"
            scale={0.4}
            fallback={
              <>
                <StylizedHumanoid
                  shirtColor="#374151"
                  pantsColor="#1F2937"
                  skinColor="#4B5563"
                  hairColor="#7F1D1D"
                  leftArmRot={[-0.9, 0, 0.5]}
                  rightArmRot={[-0.9, 0, -0.5]}
                />
                <group position={[0, 1.72, 0.15]}>
                  <PetalHead scale={1.15} />
                </group>
              </>
            }
          />
          <CharacterTag
            name={`DEMODOG PACK #0${idx + 1}`}
            role="HIVE-MIND SENTRY"
            quote="Dart's evolved kin stalking the vines."
            accent="red"
            position={[0, 1.5, 0]}
          />
        </group>
      ))}

      <SketchfabModel
        url="/models/nancy.glb"
        idleAnimation="Idle"
        hoverAnimation=""
        position={[3.9, -2.2, -86]}
        rotation={[0, -0.45, 0]}
        fallback={
          <StylizedHumanoid
            shirtColor="#7F1D1D"
            pantsColor="#1E293B"
            hairColor="#3B2314"
            rightArmRot={[-1.45, 0, 0]}
          />
        }
      />

      <SketchfabModel
        url="/models/robin.glb"
        idleAnimation="Idle"
        hoverAnimation=""
        position={[4.5, -2.2, -86]}
        rotation={[0, 0.4, 0]}
        fallback={
          <StylizedHumanoid
            shirtColor="#1E3A8A"
            pantsColor="#374151"
            hairColor="#78350F"
            leftArmRot={[-1.3, 0, 0]}
          />
        }
      />
    </group>
  );
};

const MindFlayerPresence: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const lightningLightRef = useRef<THREE.PointLight>(null);

  const tendrils = useMemo(() => {
    const curves: THREE.Vector3[][] = [];
    curves.push([
      new THREE.Vector3(0, -10, 0),
      new THREE.Vector3(0, 12, -2),
      new THREE.Vector3(1.5, 28, 0),
      new THREE.Vector3(0, 38, 2),
    ]);
    const limbConfigs = [
      [-6, 26, -18, 12, -32, -8],
      [-8, 30, -24, 20, -42, 2],
      [-5, 22, -16, 4, -26, -12],
      [-3, 32, -12, 38, -22, 26],
      [6, 26, 18, 12, 32, -8],
      [8, 30, 24, 20, 42, 2],
      [5, 22, 16, 4, 26, -12],
      [3, 32, 12, 38, 22, 26],
    ];
    limbConfigs.forEach(([x1, y1, x2, y2, x3, y3]) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 22, 0),
        new THREE.Vector3(x1, y1, -2),
        new THREE.Vector3(x2, y2, 3),
        new THREE.Vector3(x3, y3, -4),
      ]);
      curves.push(curve.getPoints(32));
    });
    return curves;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(t * 0.4) * 1.2 - 4;
      groupRef.current.rotation.z = Math.sin(t * 0.25) * 0.03;
    }
    if (lightningLightRef.current) {
      const flash =
  Math.sin(t * 2.1) > 0.965 ? 24 : 6;
lightningLightRef.current.intensity = THREE.MathUtils.lerp(
  lightningLightRef.current.intensity,
  flash,
  0.12
);

    }
  });

  return (
    <group ref={groupRef} position={[0, -4, -185]} scale={[1.45, 1.45, 1.45]}>
      <pointLight
        ref={lightningLightRef}
        position={[0, 32, -18]}
        color="#E71D36"
        intensity={25}
        distance={260}
        decay={1.5}
      />
      <pointLight position={[-25, 20, -10]} color="#00F0FF" intensity={10} distance={140} />

      <mesh position={[0, 27, 0]}>
        <icosahedronGeometry args={[4.8, 2]} />
        <meshStandardMaterial color="#040407" roughness={0.9} metalness={0.2} />
      </mesh>

      {tendrils.map((pts, idx) => (
        <Line key={idx} points={pts} color="#06070B" lineWidth={idx === 0 ? 14 : 6} />
      ))}
    </group>
  );
};

const InstancedEnvironment: React.FC = () => {
  const monolithMeshRef = useRef<THREE.InstancedMesh>(null);
  const sporeMeshRef = useRef<THREE.InstancedMesh>(null);

  const monolithCount = 52;
  const sporeCount = 450;

  const monolithData = useMemo(() => {
    return Array.from({ length: monolithCount }).map((_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      const z = -18 - i * 3.5;
      const x = side * (7.5 + Math.random() * 16);
      const y = -2 + Math.random() * 4;
      const scaleY = 8 + Math.random() * 18;
      const rotZ = (Math.random() - 0.5) * 0.28;
      return { x, y, z, scaleY, rotZ };
    });
  }, []);

  const sporeData = useMemo(() => {
    return Array.from({ length: sporeCount }).map(() => ({
      x: (Math.random() - 0.5) * 55,
      y: (Math.random() - 0.5) * 28,
      z: -Math.random() * 210 + 15,
      speed: 0.15 + Math.random() * 0.45,
      offset: Math.random() * Math.PI * 2,
      scale: 0.04 + Math.random() * 0.09,
    }));
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  React.useLayoutEffect(() => {
    if (!monolithMeshRef.current) return;
    monolithData.forEach((m, i) => {
      dummy.position.set(m.x, m.y, m.z);
      dummy.rotation.set(0, 0, m.rotZ);
      dummy.scale.set(1.1, m.scaleY, 1.1);
      dummy.updateMatrix();
      monolithMeshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    monolithMeshRef.current.instanceMatrix.needsUpdate = true;
  }, [dummy, monolithData]);

  useFrame(({ clock }) => {
    if (!sporeMeshRef.current) return;
    const t = clock.getElapsedTime();
    const gravityDirection = scrollState.progress > 0.15 ? 1 : -0.5;

    for (let i = 0; i < sporeCount; i++) {
      const s = sporeData[i];
      const yPos = ((s.y + t * s.speed * gravityDirection + 14) % 28) - 14;
      const xPos = s.x + Math.sin(t * 0.6 + s.offset) * 0.8;
      dummy.position.set(xPos, yPos, s.z);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      sporeMeshRef.current.setMatrixAt(i, dummy.matrix);
    }
    sporeMeshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={monolithMeshRef} args={[undefined, undefined, monolithCount]}>
        <cylinderGeometry args={[0.35, 0.65, 1, 6]} />
        <meshStandardMaterial color="#0B0E14" roughness={0.85} metalness={0.3} />
      </instancedMesh>

      <instancedMesh ref={sporeMeshRef} args={[undefined, undefined, sporeCount]}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#9BA8B8" transparent opacity={0.65} />
      </instancedMesh>

      <Sparkles
        count={220}
        scale={[38, 18, 190]}
        position={[0, 2, -90]}
        size={3.5}
        speed={0.35}
        color="#E71D36"
      />
    </group>
  );
};

const FloatingSymposiumArtifacts: React.FC = () => {
  return (
    <group>
      <Float speed={1.6} rotationIntensity={0.35} floatIntensity={1.2}>
        <group position={[-4.8, 1.4, -42]} rotation={[0.1, 0.45, -0.08]}>
          <SketchfabModel
            url="/models/clock.glb"
            idleAnimation="Idle"
            hoverAnimation=""
            position={[0, 0, 0]}
            rotation={[0, 0, 0]}
          />
        </group>
      </Float>

      <Float speed={1.5} rotationIntensity={0.4} floatIntensity={1.1}>
        <group position={[-5.2, 1.2, -84]} rotation={[0, 0.5, 0]}>
          <SketchfabModel
            url="/models/d20.glb"
            idleAnimation="Idle"
            hoverAnimation=""
            scale={0.8}
          />
        </group>
      </Float>

     
      <Float speed={1.8} rotationIntensity={0.5} floatIntensity={1.3}>
        <group position={[5.2, 1.5, -96]} rotation={[0.2, -0.5, 0.15]}>
          <SketchfabModel
            url="/models/walkie.glb"
            idleAnimation="Idle"
            hoverAnimation=""
            position={[0, 0, 0]}
            rotation={[0, 0, 0]}
          />
        </group>
      </Float>
    </group>
  );
};

const BicycleTimelineSequence: React.FC = () => {
  const bikeGroupRef = useRef<THREE.Group>(null);
  const frontWheelRef = useRef<THREE.Mesh>(null);
  const rearWheelRef = useRef<THREE.Mesh>(null);

  const roadCurve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -2.2, -112),
      new THREE.Vector3(-3.2, -2.2, -120),
      new THREE.Vector3(2.8, -2.2, -129),
      new THREE.Vector3(-2.6, -2.2, -138),
      new THREE.Vector3(2.4, -2.2, -147),
      new THREE.Vector3(0, -2.2, -158),
    ]);
  }, []);

  const roadPoints = useMemo(() => roadCurve.getPoints(90), [roadCurve]);

  useFrame(() => {
    if (!bikeGroupRef.current) return;
    const rawBikeT = (scrollState.progress - 0.55) / 0.25;
    const bikeT = THREE.MathUtils.clamp(rawBikeT, 0.01, 0.99);

    const pos = roadCurve.getPointAt(bikeT);
    const tangent = roadCurve.getTangentAt(bikeT).normalize();

    bikeGroupRef.current.position.copy(pos);
    const targetLook = pos.clone().add(tangent);
    bikeGroupRef.current.lookAt(targetLook);

    const wheelSpin = bikeT * Math.PI * 28;
    if (frontWheelRef.current) frontWheelRef.current.rotation.x = wheelSpin;
    if (rearWheelRef.current) rearWheelRef.current.rotation.x = wheelSpin;
  });

  return (
    <group>
      <Line points={roadPoints} color="#E71D36" lineWidth={3} />

      <group position={[-5.2, -1.1, -134]} rotation={[0, 0.45, 0]}>
        <mesh>
          <boxGeometry args={[2.8, 2.2, 2.4]} />
          <meshStandardMaterial color="#291A12" roughness={0.9} />
        </mesh>
        {[-1, -0.5, 0, 0.5, 1].map((lx, idx) => (
          <mesh key={idx} position={[lx, 0.65, 1.24]}>
            <sphereGeometry args={[0.09, 10, 10]} />
            <meshBasicMaterial
              color={['#E71D36', '#00F0FF', '#F59E0B', '#10B981', '#EC4899'][idx]}
            />
          </mesh>
        ))}
      </group>

      <group ref={bikeGroupRef} position={[0, -2.2, -114]}>
        <group position={[0, 0.55, -0.15]}>
          <StylizedHumanoid
            shirtColor="#DC2626"
            pantsColor="#1E3A8A"
            hairColor="#3B2314"
            leftArmRot={[-1.0, 0, 0.25]}
            rightArmRot={[-1.0, 0, -0.25]}
          />
          <CharacterTag
            name="WILL BYERS (WILL THE WISE)"
            role="CLERIC MIRKWOOD RIDER"
            quote="He's here... I can still feel him on my neck."
            accent="amber"
            position={[0, 2.35, 0]}
          />
        </group>

        <mesh ref={rearWheelRef} position={[0, 0.55, -0.75]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.52, 0.05, 12, 28]} />
          <meshStandardMaterial color="#EBE6DC" metalness={0.8} roughness={0.3} />
        </mesh>

        <mesh ref={frontWheelRef} position={[0, 0.55, 0.75]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.52, 0.05, 12, 28]} />
          <meshStandardMaterial color="#EBE6DC" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
};

const CameraSplineRig: React.FC = () => {
  const { camera, scene } = useThree();
  const flashlightRef = useRef<THREE.PointLight>(null);
  const currentProgress = useRef(0);

  const normalWorldColor = useMemo(() => new THREE.Color('#131924'), []);
  const upsideDownColor = useMemo(() => new THREE.Color('#0A101A'), []);


  const cameraPath = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.5, 11),
      new THREE.Vector3(0, 1.5, -15),
      new THREE.Vector3(0, 1.6, -34),
      new THREE.Vector3(0.5, 1.8, -56),
      new THREE.Vector3(-0.5, 1.6, -82),
      new THREE.Vector3(0, 0.7, -115),
      new THREE.Vector3(-1.4, 0.6, -135),
      new THREE.Vector3(0, 0.8, -152),
      new THREE.Vector3(0, 1.2, -166),
    ]);
  }, []);

  const lookAtPath = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.2, -12),
      new THREE.Vector3(0, 1.6, -38),
      new THREE.Vector3(1.5, 1.8, -48),
      new THREE.Vector3(0, 1.6, -72),
      new THREE.Vector3(0, 1.2, -96),
      new THREE.Vector3(-1.5, -1.2, -126),
      new THREE.Vector3(1.2, -1.2, -146),
      new THREE.Vector3(0, 2.5, -175),
      new THREE.Vector3(0, 22.0, -195),
    ]);
  }, []);

  useFrame((_, delta) => {
    const damping = scrollState.reducedMotion ? 1.0 : Math.min(1, delta * 4.5);
    currentProgress.current = THREE.MathUtils.lerp(
      currentProgress.current,
      scrollState.progress,
      damping
    );

    const t = THREE.MathUtils.clamp(currentProgress.current, 0.001, 0.999);
    const camPos = cameraPath.getPointAt(t);
    const lookTarget = lookAtPath.getPointAt(t);

    const worldBlend = THREE.MathUtils.smoothstep(t, 0.08, 0.18);
    if (scene.background instanceof THREE.Color) {
      scene.background.lerpColors(normalWorldColor, upsideDownColor, worldBlend);
    }

    const parallaxX = scrollState.pointerX * (scrollState.reducedMotion ? 0.1 : 0.85);
    const parallaxY = scrollState.pointerY * (scrollState.reducedMotion ? 0.1 : 0.55);

    camera.position.set(camPos.x + parallaxX, camPos.y + parallaxY, camPos.z);
    camera.lookAt(
      lookTarget.x + parallaxX * 1.4,
      lookTarget.y + parallaxY * 1.2,
      lookTarget.z
    );

    if (flashlightRef.current) {
      flashlightRef.current.position.set(
        camera.position.x + scrollState.pointerX * 6,
        camera.position.y + scrollState.pointerY * 4,
        camera.position.z - 4
      );
    }
  });

  return (
    <pointLight
      ref={flashlightRef}
      color={scrollState.hoveredEventId ? '#E71D36' : '#00F0FF'}
      intensity={scrollState.hoveredEventId ? 16 : 7}
      distance={22}
      decay={1.8}
    />
  );
};

export const UpsideDownWorld: React.FC = () => {
  return (
    <>
      <color attach="background" args={['#131924']} />
      <fogExp2 attach="fog" args={['#080B12', 0.018]} />

      <ambientLight intensity={0.5} color="#1E293B" />
      <directionalLight position={[5, 15, 10]} intensity={0.9} color="#E71D36" />

      <CameraSplineRig />
      <HawkinsNormalWorldAndEleven />
      <DimensionalRiftGate />
      <VecnaHenryCreelSanctum />
      <MaxLucasDustinSteveScene />
      <DemogorgonDemodogsAndHunters />
      <MindFlayerPresence />
      <InstancedEnvironment />
      <FloatingSymposiumArtifacts />
      <BicycleTimelineSequence />

      <gridHelper args={[240, 120, '#E71D36', '#12161F']} position={[0, -2.25, -90]} />

      <EffectComposer multisampling={0}>
  <Bloom luminanceThreshold={0.75} mipmapBlur intensity={0.45} radius={0.5} />
  <Noise opacity={0.02} />
  <Vignette eskil={false} offset={0.22} darkness={0.78} />
</EffectComposer>

    </>
  );
};
