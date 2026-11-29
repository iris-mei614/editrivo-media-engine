import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {mediaCommand} from '../src/commands.ts';
import {engineAssets,readEngineAsset} from '../src/assets.mjs';
const options={start:0,end:1,format:'mp4',quality:'23'};
for(const tool of ['trim-audio','extract-audio','trim-video','compress-video','convert-video','video-to-gif']){
 const result=mediaCommand({...options,tool});assert.ok(result.args.includes('input'));assert.equal(result.args.at(-1),'output.'+result.format);
}
assert.throws(()=>mediaCommand({...options,tool:'trim-video',end:0}));
assert.throws(()=>mediaCommand({...options,tool:'video-to-gif',end:16}));
assert.deepEqual(engineAssets,['ffmpeg-core.js','ffmpeg-core.wasm.bin']);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
assert.equal(hash((await readEngineAsset(engineAssets[0])).bytes),'67a48f11645f85439f3fde4f2119042c16b374b910206b7a7a24f342e28dcae3');
assert.equal(hash(gunzipSync((await readEngineAsset(engineAssets[1])).bytes)),'9f57947a5bd530d8f00c5b3f2cb2a3492faa7e5d823315342d6a8656d0a6b7b7');
await assert.rejects(readEngineAsset('unknown'));
console.log('6 media operations, validation and unchanged engine asset hashes verified.');
