import test from "node:test";
import assert from "node:assert/strict";
import {duration,sample,cutPose,epilogue,foley} from "../src/last-dance.mjs";

test("Six beats in each language, a pause before the scissors",()=>{
  for(const flag of ["PT","EN","IT"]){
    const lines=new Set();
    for(let i=0;i<=duration*60;i++){
      const frame=sample(i/60,flag,false);
      if(frame.text) lines.add(frame.text);
      for(const k of ["alpha","lift","cut","black","returnToPage","pulse"])
        assert.ok(frame[k]>=0 && frame[k]<=1,k);
    }
    assert.equal(lines.size,6);
    assert.equal(sample(26,flag,false).text,"");
  }
});
test("The paper returns with a hole, including in reduced motion",()=>{
  for(const reduced of [false,true]){
    const at=t=>sample(t,"PT",reduced);
    assert.equal(at(8).lift,1); assert.equal(at(8).cut,0);
    assert.equal(at(16).lift,0);
    assert.equal(at(15.4).pulse,reduced?0:1);
    assert.equal(at(38).cut,1); assert.equal(at(38).lift,1);
    assert.equal(at(duration).black,1); assert.equal(at(0).cut,0);
  }
});

test("Twelve closures, then one falling disc and a bird in Z",()=>{
  for(let i=0;i<12;i++){
    const t=29.5+i*0.5;
    assert.equal(cutPose(t).cut,i/12);
    assert.ok(Math.abs(cutPose(t+0.33).cut-(i+1)/12)<1e-8);
    assert.ok(cutPose(t+0.33).jaw<cutPose(t).jaw);
  }
  assert.equal(cutPose(35.5).drop,0);
  assert.equal(cutPose(37).drop,1);
  assert.equal(cutPose(31,true).tools,0);
  assert.equal(epilogue(8,false).bird,1);
  assert.equal(epilogue(8,false).cut,1);
  assert.equal(epilogue(11,false).lift,0);
});

test("Each snip triggers one scrape and two impact layers at every frame rate",()=>{
  for(const fps of [24,60,120]){
    let sounds=0;
    const param={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}};
    const node=()=>({connect(dest){return dest},start(){sounds++},frequency:param,gain:param,Q:{}});
    const ctx={sampleRate:8000,currentTime:0,createBufferSource:node,createBiquadFilter:node,createGain:node,
      createBuffer:(_,n)=>({getChannelData:()=>new Float32Array(n)})};
    for(let i=0;i<6*fps;i++) foley(ctx,{},29.5+i/fps,29.5+(i+1)/fps);
    assert.equal(sounds,36);
  }
});
