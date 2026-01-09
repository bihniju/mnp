'use client';

import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls, ContactShadows } from '@react-three/drei';
import { AvatarManager } from './3d/AvatarManager';

export default function ModelViewer() {
    return (
        <div className="h-screen w-full bg-gray-100">
            <Canvas shadows camera={{ position: [0, 1.5, 4], fov: 50 }}>
                <color attach="background" args={['#f0f0f0']} />

                <ambientLight intensity={0.5} />
                <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} shadows intensity={1.5} />

                <group position={[0, -1, 0]}>
                    <AvatarManager />
                    <ContactShadows opacity={0.4} scale={10} blur={2.5} far={4} resolution={256} color="#000000" />
                </group>


                <Environment preset="city" />
                {/* Restrict orbital controls so they can't look under the floor etc */}
                <OrbitControls
                    minPolarAngle={Math.PI / 3}
                    maxPolarAngle={Math.PI / 1.8}
                    minDistance={2}
                    maxDistance={6}
                />
            </Canvas>
        </div>
    );
}
