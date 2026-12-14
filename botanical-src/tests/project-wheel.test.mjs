import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createProjectWheel } from '../src/projectWheel.js';

function browse(deltas, interval=16) {
  const wheel=createProjectWheel();
  return deltas.map((dy,i)=>wheel.step(dy,i*interval)).filter(Boolean);
}

test('a light stroke advances once and idle motion does not accumulate',()=>{
  assert.deepEqual(browse([2,5,10,11,6,4,3,2,1]),[1]);
  assert.deepEqual(browse([20,20,20],200),[]);
});
test('momentum tails do not advance the directory',()=>{
  assert.deepEqual(browse([90,79,65,58,43,36,34,27,22,18,15,12,9,6,4,2,1]),[1]);
});
test('a sustained fast stroke advances more often than a slow one',()=>{
  const fast=browse(Array(24).fill(62)), slow=browse(Array(24).fill(9));
  assert.equal(fast.length,4);
  assert.equal(slow.length,2);
});
test('deliberate notches and reversals work without the former lockout',()=>{
  assert.deepEqual(browse([100,100,100,-100],95),[1,1,1,-1]);
  assert.deepEqual(browse([55,39,12,4,3,40],30),[1,1]);
});
test('reading cancels unfinished motion',()=>{
  const wheel=createProjectWheel();
  assert.equal(wheel.step(27,0),0);
  wheel.reset();
  assert.equal(wheel.step(18,30),0);
});
