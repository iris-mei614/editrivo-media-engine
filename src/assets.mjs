import {readFile} from 'node:fs/promises';
import {promisify} from 'node:util';
import {gzip} from 'node:zlib';
const assets = {
  'ffmpeg-core.js': import.meta.resolve('@ffmpeg/core'),
  'ffmpeg-core.wasm.bin': import.meta.resolve('@ffmpeg/core/wasm'),
};
export const engineAssets = Object.keys(assets);
export async function readEngineAsset(asset) {
  if (!Object.hasOwn(assets, asset)) throw new Error('Unknown engine asset');
  const bytes = await readFile(new URL(assets[asset]));
  const wasm = asset.endsWith('.bin');
  return {bytes: wasm ? await promisify(gzip)(bytes) : bytes, contentType: wasm ? 'application/gzip' : 'text/javascript'};
}
