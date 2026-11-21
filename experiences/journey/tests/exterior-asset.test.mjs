import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createLaunchDirector} from '../src/sophia-launch-director.ts';

const asset = new URL('../public/assets/rocket.glb', import.meta.url);
test('the staged exterior GLB supports the complete launch without Sophia’s source rig', {
  skip: existsSync(asset) ? false : 'Generate the review GLB to exercise the real asset.',
}, async () => {
  const raw = await readFile(asset);
  const bytes = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength);
  globalThis.self = globalThis;
  globalThis.createImageBitmap = async () => ({width: 256, height: 256, close() {}});
  globalThis.ProgressEvent = class extends Event {};
  const gltf = await new GLTFLoader().parseAsync(bytes, '');
  assert.equal(gltf.scene.getObjectByName('Sophia_Astronauta_Rider_Mount'), undefined);
  assert.equal(gltf.animations.length, 3);
  gltf.scene.traverse(node => assert.ok(!node.isSkinnedMesh));
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(38, 390 / 844);
  const element = Object.assign(new EventTarget(), {
    ownerDocument: new EventTarget(), style: {}, getRootNode: () => element,
    clientWidth: 390, clientHeight: 844,
  });
  const controls = new OrbitControls(camera, element);
  const director = createLaunchDirector(gltf, scene, camera, controls, () => false, {journey: true, coarse: true});
  assert.equal(director.supported, true);
  assert.ok(director.snapshot().clippedCanopy);
  director.apply(8.4);
  assert.ok(director.snapshot().exhaustVisible);
  const star = scene.getObjectByName('Nose_Star_Front');
  const section = scene.getObjectByName('Fuselage').material.clippingPlanes[0];
  assert.ok(section.distanceToPoint(star.getWorldPosition(new T.Vector3())) > 0);

  controls.dispatchEvent({type: 'start'});
  const center = controls.target.clone();
  const radius = controls.getDistance();
  for (let i = 0; i < 16; i++) {
    const azimuth = i * Math.PI / 8;
    camera.position.copy(center).add(new T.Vector3(radius * Math.cos(azimuth), radius * .18, radius * Math.sin(azimuth)));
    controls.update();
    director.apply(8.4);
    assert.ok(camera.position.y > director.snapshot().baseWorld[1]);
    assert.ok(controls.target.distanceTo(center) < 1e-8);
  }
  director.apply(22);
  assert.equal(director.snapshot().saturn.distanceKm, 82e6);
  director.reset(true);
  assert.equal(director.snapshot().cameraMode, 'USER');
  director.dispose();
  controls.dispose();
});
