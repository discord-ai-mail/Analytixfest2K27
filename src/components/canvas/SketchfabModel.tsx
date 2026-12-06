import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useAnimations, useCursor, useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { clone as skeletonClone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { soundEngine } from '../../utils/soundEngine';

export interface SketchfabModelProps {
  url: string;
  idleAnimation?: string;
  hoverAnimation?: string;
  hoverScaleBoost?: number;
  scale?: number | [number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  fallback?: React.ReactNode;
}

class GLTFErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

const LoadedGLTFModel: React.FC<SketchfabModelProps> = ({
  url,
  idleAnimation,
  hoverAnimation,
  hoverScaleBoost = 1.08,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const wasHovered = useRef(false);

  useCursor(hovered);

  const { scene, animations } = useGLTF(url);
  const clonedScene = useMemo(() => skeletonClone(scene), [scene]);
  const { actions, names } = useAnimations(animations, groupRef);

  useEffect(() => {
    console.log(
      `%c[SKETCHFAB GLB LOADED] ${url}`,
      'background: #E71D36; color: #fff; font-weight: bold; padding: 2px 6px;'
    );
    if (names.length > 0) {
      console.log(`🎬 Available Animations in ${url}:`, names);
    } else {
      console.log(`ℹ️ No embedded keyframe animations found in ${url} (static mesh).`);
    }
  }, [url, names]);

  useEffect(() => {
    if (!names || names.length === 0) return;

    const resolvedIdle =
      (idleAnimation &&
        names.find((n) => n.toLowerCase().includes(idleAnimation.toLowerCase()))) ||
      names.find((n) => /idle|stand|breath|wait|pose/i.test(n)) ||
      names[0];

    const resolvedHover =
      (hoverAnimation &&
        names.find((n) => n.toLowerCase().includes(hoverAnimation.toLowerCase()))) ||
      names.find((n) => /attack|roar|scream|bite|slash|action|run|walk|jump|spell|float/i.test(n)) ||
      (names.length > 1 ? names[1] : names[0]);

    const targetClipName = hovered ? resolvedHover : resolvedIdle;

    Object.entries(actions).forEach(([clipName, action]) => {
      if (!action) return;
      if (clipName === targetClipName) {
        action.reset().fadeIn(0.25).play();
        action.timeScale = hovered && names.length === 1 ? 1.85 : 1.0;
      } else {
        action.fadeOut(0.25);
      }
    });
  }, [hovered, actions, names, idleAnimation, hoverAnimation]);

  const baseScaleVec = useMemo(() => {
    if (typeof scale === 'number') return new THREE.Vector3(scale, scale, scale);
    return new THREE.Vector3(scale[0], scale[1], scale[2]);
  }, [scale]);
  const targetScaleVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    targetScaleVec.copy(baseScaleVec).multiplyScalar(hovered ? hoverScaleBoost : 1);
    groupRef.current.scale.lerp(targetScaleVec, Math.min(1, delta * 8));
  });

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={rotation}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (!wasHovered.current) {
          wasHovered.current = true;
          setHovered(true);
          soundEngine.playHoverPulse();
        }
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        wasHovered.current = false;
        setHovered(false);
      }}
    >
      <primitive object={clonedScene} />
      {hovered && (
        <pointLight
          position={[0, 2.2, 1.5]}
          color="#E71D36"
          intensity={18}
          distance={10}
        />
      )}
    </group>
  );
};

const InteractiveFallbackWrapper: React.FC<{
  children: React.ReactNode;
  hoverScaleBoost?: number;
}> = ({ children, hoverScaleBoost = 1.08 }) => {
  const ref = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const wasHovered = useRef(false);
  const targetScale = useMemo(() => new THREE.Vector3(1, 1, 1), []);
  useCursor(hovered);

  useFrame(({ clock }, delta) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    const s = hovered ? hoverScaleBoost : 1.0;
    targetScale.set(s, s, s);
    ref.current.scale.lerp(targetScale, Math.min(1, delta * 8));
    ref.current.rotation.y = hovered ? Math.sin(t * 14) * 0.18 : 0;
  });

  return (
    <group
      ref={ref}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (!wasHovered.current) {
          wasHovered.current = true;
          setHovered(true);
          soundEngine.playHoverPulse();
        }
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        wasHovered.current = false;
        setHovered(false);
      }}
    >
      {children}
      {hovered && (
        <pointLight position={[0, 2, 1]} color="#E71D36" intensity={15} distance={9} />
      )}
    </group>
  );
};

export const SketchfabModel: React.FC<SketchfabModelProps> = (props) => {
  const interactiveFallback = props.fallback ? (
    <InteractiveFallbackWrapper hoverScaleBoost={props.hoverScaleBoost}>
      {props.fallback}
    </InteractiveFallbackWrapper>
  ) : null;

  return (
    <GLTFErrorBoundary fallback={interactiveFallback}>
      <Suspense fallback={interactiveFallback}>
        <LoadedGLTFModel {...props} />
      </Suspense>
    </GLTFErrorBoundary>
  );
};