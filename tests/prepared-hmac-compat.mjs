// Independent WebCrypto oracle for the existing proof wire format.
// No changed schema/secret, no provider call, no real data.
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
import {certify,prepareFragment,assemblePrepared} from '../worker/prepared-progress.mjs';
const env={HH_SESSION_SECRET:'fixture-秘密🐱-'.repeat(8)},owner='fixture-owner',epoch='fixture-epoch',cards='hanzi-garden-v1',nav='hanzi-match-navigation-v1';
const enc=new TextEncoder();
const oldKey=await crypto.subtle.importKey('raw',enc.encode(env.HH_SESSION_SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
const signed=(type,value,o=owner,e=epoch)=>enc.encode(JSON.stringify(['hh-prepared-v1',o,e,type,value]));
async function oldProof(type,value){return {value,mac:Buffer.from(await crypto.subtle.sign('HMAC',oldKey,signed(type,value))).toString('hex')}}
const baseValue={revision:1,hash:'fixture-hash',mask:9,importing:false,split:1};
const newBase=await certify(env,owner,epoch,'base',baseValue),oldBase=await oldProof('base',baseValue);
assert.deepEqual(newBase,oldBase);
const book={one:{h:'好',p:'hǎo',m:'tốt 🐱'}};
const sessions=Object.fromEntries(Array.from({length:100},(_,i)=>{const id='s'+i;return [id,{id,context:{},activities:[{key:'words',pool:[]}],boards:{},completed:[],index:0,page:0,note:'字'.repeat(6500)}]}));
const navigation={version:1,coverage:{},unlocked:1,sessions};
const proofs=[await prepareFragment(env,owner,epoch,nav,{...navigation,sessions:{}})];
for(const [id,v] of Object.entries(sessions))proofs.push(await prepareFragment(env,owner,epoch,'sessions',{[id]:v}));
const newParts=[{kind:cards,proofs:[await prepareFragment(env,owner,epoch,cards,book)]},{kind:nav,proofs}];
const oldParts=[];
for(const part of newParts){
 const prior=[];
 for(const proof of part.proofs){
  assert.equal(await crypto.subtle.verify('HMAC',oldKey,Buffer.from(proof.mac,'hex'),signed('fragment',proof.value)),true);
  const oracle=await oldProof('fragment',proof.value);assert.deepEqual(oracle,proof);prior.push(oracle);
 }
 oldParts.push({kind:part.kind,proofs:prior});
}
const actual=await assemblePrepared(env,owner,epoch,oldBase,oldParts);
assert.equal(actual,await assemblePrepared(env,owner,epoch,newBase,newParts));
const stored=JSON.parse(actual);const raw=gunzipSync(Buffer.from(stored[2],'base64'));
assert.equal(raw.length,stored[1]);assert.equal(raw.toString(),JSON.stringify({[cards]:book,[nav]:navigation}));
for(const badMac of ['0'.repeat(64),'abc','A'.repeat(64),null,{},Array(32).fill(0)]){
 const changed=structuredClone(oldParts);changed[1].proofs[75].mac=badMac;
 await assert.rejects(assemblePrepared(env,owner,epoch,oldBase,changed));
}
const changed=structuredClone(oldParts);changed[1].proofs[50].value.segments[0].crc^=1;await assert.rejects(assemblePrepared(env,owner,epoch,oldBase,changed));
await assert.rejects(assemblePrepared(env,'different-owner',epoch,oldBase,oldParts));
await assert.rejects(assemblePrepared(env,owner,'different-epoch',oldBase,oldParts));
await assert.rejects(assemblePrepared(env,owner,epoch,{...oldBase,mac:'0'.repeat(64)},oldParts));
await assert.rejects(assemblePrepared(env,owner,epoch,oldBase,[oldParts[0]]));
await assert.rejects(certify({HH_SESSION_SECRET:''},owner,epoch,'base',baseValue));
console.log('Prepared HMAC: 102 original WebCrypto fragment signatures + base, old/new exact gzip, tamper, malformed MAC, owner/epoch/partition/empty-key fences PASS');
