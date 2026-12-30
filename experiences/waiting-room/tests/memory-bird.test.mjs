import assert from "node:assert/strict";
import {test} from "node:test";
import {sampleWakeMemories,sampleMemoryFlight,MEMORY_CUTAWAY,MEMORY_SATURN} from "../src/memory-bird.mjs";

test("only one memory remains beside Sophia after waking",()=>{
 assert.deepEqual(sampleWakeMemories(0),{land:0,others:1});
 assert.ok(sampleWakeMemories(14.5).land>0&&sampleWakeMemories(14.5).others<1);
 assert.deepEqual(sampleWakeMemories(17.6),{land:1,others:0});
});

test("the surviving bird points before the porthole reveals Saturn, then returns to the exterior",()=>{
 assert.equal(sampleMemoryFlight(MEMORY_CUTAWAY-0.1).interior,false);
 assert.equal(sampleMemoryFlight(MEMORY_CUTAWAY).interior,true);
 assert.equal(sampleMemoryFlight(MEMORY_CUTAWAY).blackout,1);
 assert.equal(sampleMemoryFlight(MEMORY_CUTAWAY+0.8).planet,0);
 assert.ok(sampleMemoryFlight(MEMORY_CUTAWAY+0.8).turn>0);
 assert.equal(sampleMemoryFlight(MEMORY_CUTAWAY+1.8).planet,1);
 assert.equal(sampleMemoryFlight(MEMORY_CUTAWAY+1.8).turn,1);
 assert.equal(sampleMemoryFlight(MEMORY_SATURN).interior,false);
 assert.equal(sampleMemoryFlight(MEMORY_SATURN).blackout,1);
 assert.equal(sampleMemoryFlight(MEMORY_SATURN+1).blackout,0);
 assert.deepEqual(sampleMemoryFlight(22.5),sampleMemoryFlight(22.5));
});
