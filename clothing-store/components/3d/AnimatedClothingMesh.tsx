'use client';

import React, { useRef, useState } from 'react';
import { useGLTF } from '@react-three/drei';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import * as THREE from 'three';
import { ClothingItemData } from '@/lib/clothingData';

// Register GSAP plugin
gsap.registerPlugin(useGSAP);

interface AnimatedClothingMeshProps {
    data: ClothingItemData;
    skeleton: THREE.Skeleton; // The body's skeleton to attach to
    isMounted: boolean; // Controls enter/exit state
    onExitComplete: () => void; // Callback to finish unmounting
}

export function AnimatedClothingMesh({ data, skeleton, isMounted, onExitComplete }: AnimatedClothingMeshProps) {
    const meshRef = useRef<THREE.SkinnedMesh>(null);
    const { scene } = useGLTF(data.modelPath);

    // Find the actual mesh inside the GLB and clone it so we can modify it independently
    // Assuming the GLB contains one main SkinnedMesh
    const clonedMesh = React.useMemo(() => {
        let foundMesh: THREE.SkinnedMesh | null = null;
        scene.traverse((child) => {
            if ((child as THREE.SkinnedMesh).isSkinnedMesh && !foundMesh) {
                foundMesh = (child as THREE.SkinnedMesh).clone();
            }
        });
        return foundMesh;
    }, [scene]);


    useGSAP(() => {
        if (!meshRef.current) return;
        const mesh = meshRef.current;

        // Kill any running animations on this object
        gsap.killTweensOf(mesh.position);
        gsap.killTweensOf(mesh.rotation);
        gsap.killTweensOf(mesh.scale);

        if (isMounted) {
            // === MAGNET EFFECT (Enter Animation) ===
            // 1. Set initial state (far away, scaled down, rotated)
            mesh.position.copy(data.animationOrigin);
            mesh.scale.set(0.1, 0.1, 0.1);
            mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0); // Random starting rotation
            mesh.visible = true;

            const tl = gsap.timeline();

            tl.to(mesh.position, {
                x: 0, y: 0, z: 0, // Snap to center (where it attaches to skeleton)
                duration: 0.8,
                ease: "back.out(1.7)", // Elastic "magnet" snap effect
            }, 0);

            tl.to(mesh.rotation, {
                x: 0, y: 0, z: 0,
                duration: 0.8,
                ease: "power3.out",
            }, 0);

            tl.to(mesh.scale, {
                x: 1, y: 1, z: 1,
                duration: 0.6,
                ease: "power2.out",
            }, 0);

        } else {
            // === SNATCH EFFECT (Exit Animation) ===
            const tl = gsap.timeline({
                onComplete: () => {
                    if (meshRef.current) meshRef.current.visible = false;
                    onExitComplete(); // Tell parent it's safe to unmount node
                }
            });

            // Pull away fast ("snatch")
            tl.to(mesh.position, {
                x: data.animationOrigin.x * 1.5 + (Math.random() - 0.5), // Move towards origin but add randomness
                y: data.animationOrigin.y + (Math.random()),
                z: data.animationOrigin.z + 2, // Pull towards camera slightly
                duration: 0.5,
                ease: "power4.in", // Accelerate out
            }, 0);

            // Add dramatic rotation while being pulled
            tl.to(mesh.rotation, {
                x: (Math.random() - 0.5) * 2,
                y: (Math.random() - 0.5) * 2,
                duration: 0.5,
            }, 0)

            tl.to(mesh.scale, {
                x: 0.01, y: 0.01, z: 0.01,
                duration: 0.3,
                delay: 0.2 // Shrink near the end of the movement
            }, 0)
        }
    }, { dependencies: [isMounted, data], scope: meshRef }); // Re-run when mounted state changes

    if (!clonedMesh) return null;

    return (
        <primitive
            object={clonedMesh}
            ref={meshRef}
            // Crucial: Attach to the shared skeleton so it moves with the body
            skeleton={skeleton}
            // Initially hide until JS kicks in to position it for entry animation
            visible={false}
        />
    );
}

// Preload to avoid pop-in
useGLTF.preload('/models/clothes/tshirt_red.glb');
useGLTF.preload('/models/clothes/jeans_blue.glb');
