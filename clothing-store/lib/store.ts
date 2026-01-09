import { create } from 'zustand'

// Define available slots
export type ClothingSlot = 'top' | 'bottom' | 'shoes';

interface ClothingState {
  // Map slots to clothing IDs. null means naked slot.
  equipped: Record<ClothingSlot, string | null>;
  equipItem: (slot: ClothingSlot, id: string) => void;
  removeItem: (slot: ClothingSlot) => void;
}

export const useClothingStore = create<ClothingState>((set) => ({
  equipped: {
    top: null, // e.g., 'tshirt-red'
    bottom: null,
    shoes: null,
  },
  equipItem: (slot, id) => set((state) => ({
    equipped: { ...state.equipped, [slot]: id }
  })),
  removeItem: (slot) => set((state) => ({
    equipped: { ...state.equipped, [slot]: null }
  })),
}))
