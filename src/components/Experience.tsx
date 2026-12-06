
import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr, Preload } from '@react-three/drei';
import { UpsideDownWorld } from './canvas/UpsideDownWorld';

function Loader() {
  return null;
}

export default function Experience() {
  return (
    <div className="fixed inset-0 h-[100dvh] w-full overflow-hidden bg-[#050508]">
      <Canvas
        shadows={false}
        dpr={[1, 1.5]}
        camera={{
          position: [0, 1.5, 11],
          fov: 55,
          near: 0.1,
          far: 250
        }}
        gl={{
          antialias: false,
          alpha: false,
          powerPreference: 'high-performance'
        }}
        performance={{
          min: 0.5,
          max: 1,
          debounce: 200
        }}
      >
        <Suspense fallback={<Loader />}>
          <UpsideDownWorld />
          <AdaptiveDpr pixelated />
          <Preload all />
        </Suspense>
      </Canvas>
    </div>
  );
}
