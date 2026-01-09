'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useGLTF, useAnimations } from '@react-three/drei';
import * as THREE from 'three';
import { useClothingStore, ClothingSlot } from '@/lib/store';
import { clothingDatabase } from '@/lib/clothingData';
import { AnimatedClothingMesh } from './AnimatedClothingMesh';

export function AvatarManager() {
    const { scene: bodyScene, animations: bodyAnimations } = useGLTF('/models/body.glb');
    const { actions } = useAnimations(bodyAnimations, bodyScene);
    const equipped = useClothingStore((state) => state.equipped);

    // We need to extract the skeleton from the base body so clothes can share it.
    const skeleton = useMemo(() => {
        let skel: THREE.Skeleton | null = null;
        bodyScene.traverse((child) => {
            if ((child as THREE.SkinnedMesh).isSkinnedMesh && !skel) {
                skel = (child as THREE.SkinnedMesh).skeleton;
            }
        });
        return skel;
    }, [bodyScene]);

    // Play a basic idle animation on the body if available
    useEffect(() => {
        if (actions && actions['Idle']) {
            actions['Idle'].play();
        }
    }, [actions]);


    // --- Exit Animation Handling State ---
    // We need to keep track of items that are "leaving" so they can finish their 
    // snatch animation before being removed from the React Tree.
    const [renderingItems, setRenderingItems] = useState<{ slot: ClothingSlot, id: string, isMounted: boolean }[]>([]);

    useEffect(() => {
        // Calculate diff between what should be equipped versus what is currently rendering
        const nextRenderingItems = [...renderingItems];

        // 1. Mark removed items as isMounted: false
        nextRenderingItems.forEach((item, index) => {
            if (equipped[item.slot] !== item.id && item.isMounted) {
                nextRenderingItems[index] = { ...item, isMounted: false };
            }
        });

        // 2. Add new items as isMounted: true
        (Object.keys(equipped) as ClothingSlot[]).forEach(slot => {
            const equippedId = equipped[slot];
            const isAlreadyRendering = nextRenderingItems.some(item => item.slot === slot && item.id === equippedId && item.isMounted);

            if (equippedId && !isAlreadyRendering) {
                // Remove any exiting items sharing this slot first to avoid overlap overlaps
                const cleanList = nextRenderingItems.filter(i => i.slot !== slot || i.isMounted === false);
                cleanList.push({ slot, id: equippedId, isMounted: true });
                setRenderingItems(cleanList);
            }
        })

        // Update state if changes occurred
        // Note: The logic above modifies nextRenderingItems in place, but we need to check if we should actually update state 
        // to avoid infinite loops if nothing changed. For simplicity in this step, we just set it. 
        // Ideally we should do a deep comparison or only set if length/content changed.
        // But let's trust the logic structure for now.

        // Fix: The previous logic block might not be correctly synchronizing if we just push to local array.
        // Let's refine the synchronization strategy to be safe.

        setRenderingItems(prev => {
            let newItems = [...prev];
            let hasChanges = false;

            // A. Mark exits
            newItems = newItems.map(item => {
                if (equipped[item.slot] !== item.id && item.isMounted) {
                    hasChanges = true;
                    return { ...item, isMounted: false };
                }
                return item;
            });

            // B. Handle entries
            (Object.keys(equipped) as ClothingSlot[]).forEach(slot => {
                const equippedId = equipped[slot];
                // If we have an ID and it's not already "entering" or "present"
                const existingActive = newItems.find(i => i.slot === slot && i.id === equippedId && i.isMounted);

                if (equippedId && !existingActive) {
                    hasChanges = true;
                    // Remove any *other* active items in this slot (though 'mark exits' handled the isMounted flip)
                    // We mainly just append the new one.
                    newItems.push({ slot, id: equippedId, isMounted: true });
                }
            });

            return hasChanges ? newItems : prev;
        });

    }, [equipped]);

    const handleExitComplete = (slotToRemove: ClothingSlot, idToRemove: string) => {
        // Remove the item from rendering state entirely once GSAP is done
        setRenderingItems(prev => prev.filter(item => !(item.slot === slotToRemove && item.id === idToRemove)));
    };


    if (!skeleton) return <primitive object={bodyScene} />; // Fallback if loading

    return (
        <group dispose={null}>
            {/* The Base Nude Body */}
            <primitive object={bodyScene} />

            {/* Render Clothing Items based on transition state */}
            {renderingItems.map((item) => {
                const data = clothingDatabase[item.id];
                if (!data) return null;
                return (
                    <AnimatedClothingMesh
                        key={item.id + item.isMounted} // Key change forces re-run of GSAP hook logic
                        data={data}
                        skeleton={skeleton}
                        isMounted={item.isMounted}
                        onExitComplete={() => handleExitComplete(item.slot, item.id)}
                    />
                )
            })}
        </group>
    );
}

useGLTF.preload('/models/body.glb');
