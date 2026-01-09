import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import * as THREE from 'three';
import { RefObject } from 'react';

export const ANIMATION_DURATION = 0.6;

export const snatchAnimation = (
    ref: RefObject<THREE.Group | null>,
    onComplete: () => void
) => {
    if (!ref.current) return;

    // Random direction for "snatch" effect
    const randomX = (Math.random() - 0.5) * 5;
    const randomY = (Math.random() - 0.5) * 5;
    const randomZ = 2 + Math.random() * 2; // Always towards camera

    gsap.to(ref.current.position, {
        x: randomX,
        y: randomY,
        z: randomZ,
        duration: ANIMATION_DURATION * 0.8,
        ease: "power2.in",
        onComplete
    });

    gsap.to(ref.current.rotation, {
        x: Math.random() * Math.PI,
        y: Math.random() * Math.PI,
        duration: ANIMATION_DURATION * 0.8,
        ease: "power1.in"
    });

    gsap.to(ref.current.scale, {
        x: 0,
        y: 0,
        z: 0,
        duration: ANIMATION_DURATION * 0.8,
        delay: ANIMATION_DURATION * 0.2,
        ease: "power2.in"
    });
};

export const magnetAnimation = (
    ref: RefObject<THREE.Group | null>,
    origin: THREE.Vector3
) => {
    if (!ref.current) return;

    // Start from origin
    ref.current.position.copy(origin);
    ref.current.scale.set(0, 0, 0);

    // Animate to attached position (0,0,0 relative to parent)
    gsap.to(ref.current.position, {
        x: 0,
        y: 0,
        z: 0,
        duration: ANIMATION_DURATION,
        ease: "elastic.out(1, 0.5)"
    });

    gsap.to(ref.current.scale, {
        x: 1,
        y: 1,
        z: 1,
        duration: ANIMATION_DURATION * 0.8,
        ease: "back.out(1.7)"
    });
};
