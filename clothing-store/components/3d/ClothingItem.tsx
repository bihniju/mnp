'use client';

import React, { useRef, useEffect, useState } from 'react';
import { useGLTF } from '@react-three/drei';
import { useGSAP } from '@gsap/react';
import * as THREE from 'three';
import { ClothingItemData } from '@/lib/clothingData';
import { magnetAnimation, snatchAnimation } from '@/lib/animations';

interface ClothingItemProps {
    data: ClothingItemData;
    isRemoving?: boolean;
    onRemoveComplete?: () => void;
}

export function ClothingItem({ data, isRemoving, onRemoveComplete }: ClothingItemProps) {
    const group = useRef<THREE.Group>(null);
    const { scene } = useGLTF(data.modelPath);
    // Clone the scene so we can reuse the same model multiple times if needed without issues
    const clonedScene = React.useMemo(() => scene.clone(), [scene]);

    useGSAP(() => {
        if (isRemoving) {
            snatchAnimation(group, () => {
                if (onRemoveComplete) onRemoveComplete();
            });
        } else {
            // Magnet effect on mount
            magnetAnimation(group, data.animationOrigin);
        }
    }, [isRemoving]);

    return (
        <group ref={group} dispose={null}>
            <primitive object={clonedScene} />
        </group>
    );
}

// Preload models
export const preloadClothingModel = (path: string) => {
    useGLTF.preload(path);
};
