import { ClothingSlot } from "./store";
import * as THREE from 'three';

export interface ClothingItemData {
    id: string;
    name: string;
    slot: ClothingSlot;
    modelPath: string;
    // Optional: offset vector for animations depending on where the item is
    // e.g., shoes animate from below, shirts from above/front
    animationOrigin: THREE.Vector3;
}

export const clothingDatabase: Record<string, ClothingItemData> = {
    'sweater-gray': {
        id: 'sweater-gray',
        name: 'Gray Sweater',
        slot: 'top',
        modelPath: '/models/clothes/sweater.glb',
        animationOrigin: new THREE.Vector3(0, 2, 1) // Starts above and in front
    },
    'tshirt-red': {
        id: 'tshirt-red',
        name: 'Red T-Shirt',
        slot: 'top',
        modelPath: '/models/clothes/tshirt_red.glb',
        animationOrigin: new THREE.Vector3(0, 2, 1) // Starts slightly above and in front
    },
    'jeans-blue': {
        id: 'jeans-blue',
        name: 'Blue Jeans',
        slot: 'bottom',
        modelPath: '/models/clothes/jeans_blue.glb',
        animationOrigin: new THREE.Vector3(0, -1, 2) // Starts lower and in front
    },
    // Add more items...
};
