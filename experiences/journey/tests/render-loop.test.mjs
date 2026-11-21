import test from 'node:test';import assert from 'node:assert/strict';
import {createRenderLoop} from '../src/render-loop.mjs';
function frames(){let id=0;const queue=new Map();return {request(cb){queue.set(++id,cb);return id;},cancel(i){queue.delete(i);},flush(now=0){const due=[...queue.values()];queue.clear();due.forEach(cb=>cb(now));},get pending(){return queue.size;}};}
test('wake and reconcile never queue more than one frame',()=>{
 const raf=frames(),loop=createRenderLoop({request:raf.request,cancel:raf.cancel,eligible:()=>true,tick:()=>true});
 for(let i=0;i<20;i++){loop.wake();loop.reconcile();}
 assert.equal(raf.pending,1);
 for(let i=0;i<5;i++)raf.flush(i);
 assert.equal(raf.pending,1);assert.equal(loop.state.callbacks,5);
});
test('an ineligible page cancels its frame and resumes with a single one',()=>{
 const raf=frames();let hidden=false;
 const loop=createRenderLoop({request:raf.request,cancel:raf.cancel,eligible:()=>!hidden,tick:()=>true});
 loop.wake();hidden=true;loop.reconcile();assert.equal(raf.pending,0);assert.equal(loop.state.pending,false);
 hidden=false;loop.reconcile();loop.reconcile();assert.equal(raf.pending,1);
});
test('a tick that returns false sleeps until woken, and dispose is final',()=>{
 const raf=frames();let again=false;
 const loop=createRenderLoop({request:raf.request,cancel:raf.cancel,eligible:()=>true,tick:()=>again});
 loop.wake();raf.flush();assert.equal(raf.pending,0);
 again=true;loop.wake();raf.flush();assert.equal(raf.pending,1);
 loop.dispose();assert.equal(raf.pending,0);loop.wake();assert.equal(raf.pending,0);assert.equal(loop.state.disposed,true);
});
