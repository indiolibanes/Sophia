"""Create a self-contained exterior GLB from the Eclipse Runner flight assembly."""
import argparse
from copy import deepcopy
import hashlib
import json
from pathlib import Path
import struct


def load_glb(path):
    raw = path.read_bytes()
    magic, version, size = struct.unpack_from("<4sII", raw)
    assert (magic, version, size) == (b"glTF", 2, len(raw))
    json_size, tag = struct.unpack_from("<I4s", raw, 12)
    assert tag == b"JSON"
    model = json.loads(raw[20:20 + json_size])
    bin_at = 20 + json_size
    bin_size, bin_tag = struct.unpack_from("<I4s", raw, bin_at)
    assert bin_tag == b"BIN\0" and len(model["buffers"]) == 1
    assert bin_at + 8 + bin_size == size
    return model, memoryview(raw)[bin_at + 8:], hashlib.sha256(raw).hexdigest()


def extract_exterior(source, buffer):
    result = {"asset": {"version": "2.0", "generator": "Sophia Journey exterior packer"}}
    packed = bytearray()
    remapped = {}
    retained = set()
    nodes = source["nodes"]

    def locate(name):
        return next(i for i, node in enumerate(nodes) if node["name"] == name)

    def retain(i):
        retained.add(i)
        for child in nodes[i].get("children", []):
            retain(child)

    assembly = locate("Sophia_Flight_Left_Assembly")
    retain(locate("Rocket_Flight_Mount"))
    retained.add(assembly)
    for child in nodes[assembly]["children"]:
        if nodes[child]["name"].startswith("SpeedRibbon_"):
            retain(child)

    def attributes(values):
        return {name: copy_ref("accessors", index) for name, index in values.items()}

    def texture_info(info):
        info["index"] = copy_ref("textures", info["index"])

    def copy_ref(kind, index):
        key = kind, index
        if key in remapped:
            return remapped[key]
        output = result.setdefault(kind, [])
        remapped[key] = len(output)
        obj = deepcopy(source[kind][index])
        obj.pop("extras", None)
        output.append(obj)
        if kind == "nodes":
            assert "skin" not in obj and "camera" not in obj
            children = [copy_ref("nodes", i) for i in obj.pop("children", []) if i in retained]
            if children:
                obj["children"] = children
            if "mesh" in obj:
                obj["mesh"] = copy_ref("meshes", obj["mesh"])
        elif kind == "meshes":
            for primitive in obj["primitives"]:
                primitive["attributes"] = attributes(primitive["attributes"])
                for name, target_kind in (("indices", "accessors"), ("material", "materials")):
                    if name in primitive:
                        primitive[name] = copy_ref(target_kind, primitive[name])
                if "targets" in primitive:
                    primitive["targets"] = [attributes(target) for target in primitive["targets"]]
                assert not (set(primitive.get("extensions", {})) - {"KHR_materials_variants"})
                primitive.pop("extensions", None)
        elif kind == "materials":
            assert not (set(obj.get("extensions", {})) - {"KHR_materials_unlit", "KHR_materials_emissive_strength"})
            for name in ("normalTexture", "occlusionTexture", "emissiveTexture"):
                if name in obj:
                    texture_info(obj[name])
            for name, info in obj.get("pbrMetallicRoughness", {}).items():
                if name.endswith("Texture"):
                    texture_info(info)
        elif kind == "textures":
            assert "extensions" not in obj
            obj["source"] = copy_ref("images", obj["source"])
            if "sampler" in obj:
                obj["sampler"] = copy_ref("samplers", obj["sampler"])
        elif kind in {"accessors", "images"}:
            assert "sparse" not in obj and "uri" not in obj
            if "bufferView" in obj:
                obj["bufferView"] = copy_ref("bufferViews", obj["bufferView"])
        elif kind == "bufferViews":
            assert obj["buffer"] == 0 and "extensions" not in obj
            start = obj.get("byteOffset", 0)
            stop = start + obj["byteLength"]
            assert stop <= len(buffer)
            append_padding(packed, b"\0")
            obj["byteOffset"] = len(packed)
            packed.extend(buffer[start:stop])
        return remapped[key]

    result["scenes"] = [{"nodes": [copy_ref("nodes", assembly)]}]
    result["scene"] = 0
    keep_animations = {"Sophia_Foguete_Voo_Esquerda_Ondas_R2", "Engine_Idle", "Engine_Boost"}
    for original in source["animations"]:
        if original["name"] not in keep_animations:
            continue
        channels, samplers, indices = [], [], {}
        for channel in original["channels"]:
            if channel["target"]["node"] not in retained:
                continue
            old = channel["sampler"]
            if old not in indices:
                indices[old] = len(samplers)
                sampler = dict(original["samplers"][old])
                for field in ("input", "output"):
                    sampler[field] = copy_ref("accessors", sampler[field])
                samplers.append(sampler)
            target = dict(channel["target"])
            target["node"] = copy_ref("nodes", target["node"])
            channels.append({"target": target, "sampler": indices[old]})
        if channels:
            result.setdefault("animations", []).append({"name": original["name"], "channels": channels, "samplers": samplers})
    extensions = {key for material in result.get("materials", []) for key in material.get("extensions", {})}
    if extensions:
        result["extensionsUsed"] = sorted(extensions)
    assert {animation["name"] for animation in result["animations"]} == keep_animations
    result["buffers"] = [{"byteLength": len(packed)}]
    return result, packed


def append_padding(buf, byte):
    buf.extend(byte * (-len(buf) % 4))


def write_glb(path, model, binary):
    encoded = bytearray(json.dumps(model, separators=(",", ":"), ensure_ascii=False).encode())
    append_padding(encoded, b" ")
    append_padding(binary, b"\0")
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("wb") as out:
        out.write(struct.pack("<4sII", b"glTF", 2, 28 + len(encoded) + len(binary)))
        out.write(struct.pack("<I4s", len(encoded), b"JSON") + encoded)
        out.write(struct.pack("<I4s", len(binary), b"BIN\0") + binary)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("target", type=Path)
    args = parser.parse_args()
    if args.source.resolve() == args.target.resolve():
        parser.error("source and output paths must differ")
    model, binary, source_hash = load_glb(args.source)
    exterior, geometry = extract_exterior(model, binary)
    write_glb(args.target, exterior, geometry)
    print(json.dumps({"source_sha256": source_hash,
                      "exterior_sha256": hashlib.sha256(args.target.read_bytes()).hexdigest(),
                      "bytes": args.target.stat().st_size}))


if __name__ == "__main__":
    main()
