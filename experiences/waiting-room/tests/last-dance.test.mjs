import test from "node:test";
import assert from "node:assert/strict";
import {duration,beats,chapters,MOVEMENTS,turns,sample,epilogue,foley} from "../src/last-dance.mjs";

test("Every beat and chapter reads in each language, one at a time",()=>{
  for(const [i,flag] of ["PT","EN","IT"].entries()){
    const lines=new Set(), heads=new Set();
    for(let k=0;k<=duration*60;k++){
      const frame=sample(k/60,flag,false);
      if(frame.text) lines.add(frame.text);
      if(frame.chapter) heads.add(frame.chapter);
      for(const key of ["alpha","chapterAlpha","lift","black","turn","disc","grey","storm","bolt","window","sunrise","open"])
        assert.ok(frame[key]>=0 && frame[key]<=1,key);
    }
    assert.deepEqual([...lines],beats.map(b=>b[i+2]));
    assert.equal(heads.size,chapters.length);
  }
  beats.slice(1).forEach((b,i)=>assert.ok(b[0]>beats[i][1]));
});

test("The three movements of the song are named, and no lyric is",()=>{
  const first=sample(2,"PT",false).chapter;
  assert.match(first,/The Lightning Strike[\s\S]*Snow Patrol/);
  assert.deepEqual([6,22,43].map(t=>sample(t,"IT",false).chapter),MOVEMENTS);
});

test("The album fills, fades with adulthood, returns with lightning and ends open",()=>{
  for(const reduced of [false,true]){
    const at=t=>sample(t,"PT",reduced);
    assert.equal(at(9.5).stickers,0); assert.equal(at(19).stickers,6);
    assert.deepEqual([12,23,28,36].map(t=>at(t).spread),[0,1,2,3]);
    assert.equal(at(36.5).grey,1); assert.equal(at(39).grey,0);
    assert.equal(at(44).lift,0); assert.equal(at(52).lift,1);
    assert.equal(at(44).open,0); assert.equal(at(52).open,1);
    assert.equal(at(0).black,1); assert.equal(at(duration).black,1);
    assert.equal(at(duration).lift,0);
  }
  assert.equal(sample(37.6,"PT",false).bolt,1);
  assert.equal(sample(37.6,"PT",true).bolt,0);
  assert.ok(sample(37.6,"PT",true).storm<=0.25);
  assert.ok(sample(turns[0]+0.4,"PT",false).turn>0);
  assert.equal(sample(turns[0]+0.4,"PT",true).turn,0);
});

test("In Z the same album comes back with a bird and the Earth still missing",()=>{
  assert.equal(epilogue(4,false).lift,0);
  assert.equal(epilogue(8,false).lift,1);
  assert.equal(epilogue(8,false).bird,1);
  assert.equal(epilogue(8,false).stickers,6);
  assert.equal(epilogue(8,false).open,0);
  assert.equal(epilogue(11,false).lift,0);
});

test("The same sounds fire once at every frame rate",()=>{
  const count=(fps)=>{
    let sounds=0;
    const param={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}};
    const node=()=>({connect(dest){return dest},start(){sounds++},frequency:param,gain:param,Q:{}});
    const ctx={sampleRate:8000,currentTime:0,createBufferSource:node,createBiquadFilter:node,createGain:node,
      createBuffer:(_,n)=>({getChannelData:()=>new Float32Array(n)})};
    for(let i=0;i<duration*fps;i++) foley(ctx,{},i/fps,(i+1)/fps);
    return sounds;
  };
  for(const fps of [24,60,120]) assert.equal(count(fps),15);
});
