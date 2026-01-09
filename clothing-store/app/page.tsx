'use client';
import ModelViewer from '@/components/ModelViewer';
import { useClothingStore } from '@/lib/store';

export default function Home() {
  const { equipItem, removeItem, equipped } = useClothingStore();

  return (
    <main className="flex min-h-screen flex-col">
      <div className="absolute z-10 p-4 bg-white/80 rounded m-4">
        <h2 className="font-bold mb-2">Debug Controls</h2>
        <div className="space-x-2 mb-2">
          Top:
          <button className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600" onClick={() => equipItem('top', 'tshirt-red')}>Equip Red Shirt</button>
          <button className="px-3 py-1 border border-red-500 text-red-500 rounded hover:bg-red-50" onClick={() => removeItem('top')}>Snatch Top</button>
        </div>
        <div className="space-x-2">
          Bottom:
          <button className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600" onClick={() => equipItem('bottom', 'jeans-blue')}>Equip Jeans</button>
          <button className="px-3 py-1 border border-red-500 text-red-500 rounded hover:bg-red-50" onClick={() => removeItem('bottom')}>Snatch Bottom</button>
        </div>
        <div className="mt-2 text-sm font-mono">Currently wearing: {JSON.stringify(equipped, null, 2)}</div>
        <div className="mt-4 p-2 bg-yellow-100 text-yellow-800 text-xs rounded">
          Note: 3D models must be present in public/models/ for this to work.
        </div>
      </div>
      <ModelViewer />
    </main>
  );
}
