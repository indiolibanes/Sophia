// The blue flight uniform of the film, painted over the supplied suit kit:
// blue cloth, navy gloves and boots, silver cuffs and a dark harness.
export function paintFlightUniform(T, model) {
  const make = (color, more) => new T.MeshStandardMaterial({color, roughness: 0.72, metalness: 0.05, ...more});
  const blue = make(0x2f58ad), navy = make(0x19224c, {roughness: 0.55});
  const silver = make(0xc9d3e2, {metalness: 0.75, roughness: 0.3});
  const harness = make(0x1d2233), plate = make(0x24448e), light = make(0x8fd4ff, {emissive: 0x4f9fe0, emissiveIntensity: 1.4});
  model.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const name = mesh.material.name;
    if (name === 'Astro suit graffiti') mesh.material = /Glove|Boot/.test(mesh.name) ? navy : /ChestPlate/.test(mesh.name) ? plate : blue;
    else if (name === 'Astro gold') mesh.material = /Waist/.test(mesh.name) ? harness : silver;
    else if (name === 'Astro LED') mesh.material = light;
  });
}
