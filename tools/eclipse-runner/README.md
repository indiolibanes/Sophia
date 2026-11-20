# Eclipse Runner generator

This is the original procedural rocket-only generator from the November 11, 2026
Eclipse Runner kit for Kauê Alencar's Sophia project. The kit credits the
user-supplied Lynae reference as a palette and graphic-rhythm influence. The
rocket silhouette and painted motifs were created for Sophia.

The script was copied byte for byte. Its SHA-256 is
`c9f4a9d08b4c1b655322bbf21eee727328fdb3c11e3cfeb38375af218e32434c`.
It contains the mesh and texture-generation code and needs Blender with its
bundled NumPy. Blender 4.3.2 rebuilt both the editable Blender project and the
static rocket GLB from an empty background session.

Run the script in a temporary directory. It writes both outputs next to the script.

```sh
build_dir="$(mktemp -d)"
cp tools/eclipse-runner/Sophia_Eclipse_Runner_build.py "$build_dir/"
blender --background --python "$build_dir/Sophia_Eclipse_Runner_build.py"
```

The outputs describe the static prop. Sophia's mesh, character rig, animation
and cockpit film assets are maintained independently.
