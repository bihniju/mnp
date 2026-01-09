"""
Blender Script: Replace old body with Mixamo model and rig clothing
Run with: /home/kali/blender-5.0.1-linux-x64/blender /home/kali/Desktop/Untitled.blend --background --python this_script.py
"""
import bpy
import os

# Configuration
MIXAMO_MODEL_PATH = "/home/kali/Downloads/new-model.fbx"
OUTPUT_DIR = "/home/kali/Desktop/mnp/clothing-store/public/models/clothes"
SWEATER_NAME = "tripo_node_f4592ce9-4d20-4958-a6f7-5f0fe9e59664"  # From previous scan

def main():
    print("\n=== Blender Rigging Script v2 ===\n")
    
    # Step 1: Remove old SAM 3D body and related objects
    print("[1/5] Removing old SAM 3D body...")
    objects_to_remove = []
    for obj in bpy.data.objects:
        name = obj.name
        # Remove HumanMesh, Mesh_*, Node_*, Camera, Light, Cube
        if any([
            name == "HumanMesh",
            name.startswith("Mesh_"),
            name.startswith("Node_"),
            name == "Camera",
            name == "Light", 
            name == "Cube"
        ]):
            objects_to_remove.append(obj)
    
    for obj in objects_to_remove:
        print(f"  Removing: {obj.name}")
        bpy.data.objects.remove(obj, do_unlink=True)
    
    print(f"  Removed {len(objects_to_remove)} objects")
    
    # Step 2: Import Mixamo model
    print(f"\n[2/5] Importing Mixamo model from {MIXAMO_MODEL_PATH}...")
    bpy.ops.import_scene.fbx(filepath=MIXAMO_MODEL_PATH)
    print("  ✓ Mixamo model imported")
    
    # Step 3: Find the armature and sweater
    print("\n[3/5] Finding armature and sweater...")
    armature = None
    sweater = None
    
    for obj in bpy.data.objects:
        print(f"  - {obj.name} ({obj.type})")
        if obj.type == 'ARMATURE':
            armature = obj
        if SWEATER_NAME in obj.name or 'tripo' in obj.name.lower():
            sweater = obj
    
    if not armature:
        print("\n❌ ERROR: No armature found in Mixamo model!")
        return
    
    print(f"\n  ✓ Armature: {armature.name}")
    
    if not sweater:
        # Try to find any mesh that's not part of Mixamo
        mixamo_meshes = set()
        for child in armature.children:
            if child.type == 'MESH':
                mixamo_meshes.add(child.name)
        
        for obj in bpy.data.objects:
            if obj.type == 'MESH' and obj.name not in mixamo_meshes:
                sweater = obj
                break
    
    if not sweater:
        print("\n❌ ERROR: No sweater found!")
        return
    
    print(f"  ✓ Sweater: {sweater.name}")
    
    # Step 4: Position and scale sweater to fit body
    print("\n[4/5] Positioning sweater on body...")
    
    # Get armature location and scale sweater accordingly
    sweater.location = armature.location
    
    # Apply automatic weights
    print("  Rigging sweater to armature...")
    
    bpy.ops.object.select_all(action='DESELECT')
    sweater.select_set(True)
    armature.select_set(True)
    bpy.context.view_layer.objects.active = armature
    
    try:
        bpy.ops.object.parent_set(type='ARMATURE_AUTO')
        print("  ✓ Sweater rigged with automatic weights!")
    except Exception as e:
        print(f"  ⚠ Auto-rig failed: {e}")
        print("  Trying simple parenting...")
        try:
            bpy.ops.object.parent_set(type='ARMATURE')
            print("  ✓ Sweater parented to armature")
        except Exception as e2:
            print(f"  ❌ Parenting failed: {e2}")
    
    # Step 5: Export
    print("\n[5/5] Exporting...")
    
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    
    # Export body
    bpy.ops.object.select_all(action='DESELECT')
    armature.select_set(True)
    for child in armature.children:
        child.select_set(True)
    
    body_path = os.path.join(OUTPUT_DIR, "../body.glb")
    bpy.ops.export_scene.gltf(
        filepath=body_path,
        use_selection=True,
        export_format='GLB'
    )
    print(f"  ✓ Body exported to: {body_path}")
    
    # Export sweater separately
    bpy.ops.object.select_all(action='DESELECT')
    sweater.select_set(True)
    armature.select_set(True)
    
    sweater_path = os.path.join(OUTPUT_DIR, "sweater.glb")
    bpy.ops.export_scene.gltf(
        filepath=sweater_path,
        use_selection=True,
        export_format='GLB'
    )
    print(f"  ✓ Sweater exported to: {sweater_path}")
    
    # Save blend file
    save_path = "/home/kali/Desktop/rigged_scene.blend"
    bpy.ops.wm.save_as_mainfile(filepath=save_path)
    print(f"  ✓ Scene saved to: {save_path}")
    
    print("\n=== DONE! ===")
    print(f"Body: {body_path}")
    print(f"Sweater: {sweater_path}")

if __name__ == "__main__":
    main()
