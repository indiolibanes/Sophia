// A bundled model arrives as bytes (the one-file preview) or as the address of its own file.
export async function bytes(source, tries = 2) {
  if (typeof source !== 'string') return source.buffer;
  try {
    const response = await fetch(new URL(source, document.baseURI));
    if (!response.ok) throw new Error(`${response.status} ${source}`);
    return await response.arrayBuffer();
  } catch (error) {
    if (tries > 1) return bytes(source, tries - 1);
    throw error;
  }
}
