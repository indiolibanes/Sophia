/** The surviving memory is driven by active scene time (seek/replay safe). */
const clamp=x=>Math.max(0,Math.min(1,x));
const span=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
export const MEMORY_CUTAWAY=21.4;
export const MEMORY_SATURN=24;
export function sampleWakeMemories(seconds){
 const t=Number.isFinite(seconds)?Math.max(0,seconds):0;
 return {land:span(t,13,15.6),others:1-span(t,13.9,16.5)};
}
export function sampleMemoryFlight(seconds){
 const t=Number.isFinite(seconds)?Math.max(0,seconds):0;
 const interior=t>=MEMORY_CUTAWAY&&t<MEMORY_SATURN;
 const turn=span(t,MEMORY_CUTAWAY+0.45,MEMORY_CUTAWAY+1.35);
 const planet=span(t,MEMORY_CUTAWAY+1.25,MEMORY_CUTAWAY+1.8);
 // A short fade around the insert and the original exterior transition.
 const incoming=span(t,MEMORY_CUTAWAY-0.35,MEMORY_CUTAWAY)*(1-span(t,MEMORY_CUTAWAY,MEMORY_CUTAWAY+0.35));
 const outgoing=span(t,MEMORY_SATURN-0.45,MEMORY_SATURN)*(1-span(t,MEMORY_SATURN,MEMORY_SATURN+1));
 return {interior,turn,planet,blackout:Math.max(incoming,outgoing)};
}
