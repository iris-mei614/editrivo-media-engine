import {FFmpeg} from '@ffmpeg/ffmpeg';

import {mediaCommand, mediaLimit, type MediaOptions} from './commands';
export {mediaCommand, mediaLimit, type MediaOptions} from './commands';

export interface EngineConfig {coreURL: string; wasmURL: string}

export function startMedia(file: File, options: MediaOptions, report: (status: string) => void,
  progress: (value?:number)=>void = () => {}, sourceDuration?:number, config: EngineConfig = {coreURL: "/engine/ffmpeg-core.js", wasmURL: "/engine/ffmpeg-core.wasm.bin"}) {
  const {args, format} = mediaCommand(options);
  const ffmpeg = new FFmpeg();
  const output = 'output.' + format;
  const mime: Record<string, string> = {wav: 'audio/wav', mp3: 'audio/mpeg', mp4: 'video/mp4', webm: 'video/webm', gif: 'image/gif'};
  const abort = new AbortController();
  const cancel = () => {
    abort.abort();
    ffmpeg.terminate();
  };
  const promise = (async () => {
    let timedOut = false;
    let wasmURL: string | undefined;
    const timer = window.setTimeout(() => {
      timedOut = true;
      cancel();
    }, 180_000);
    try {
      report('Loading the media engine…');
      if (typeof DecompressionStream !== 'function' || typeof WebAssembly !== 'object') {
        throw new Error('This browser cannot run the media engine. Try an up-to-date browser.');
      }
      const response = await fetch(config.wasmURL, {signal: abort.signal});
      if (!response.ok || !response.body) throw new Error('The media engine could not be loaded. Try again.');
      const bytesTotal=Number(response.headers.get('content-length'));
      let bytesReceived=0;
      const measured:ReadableStream<BufferSource> = bytesTotal>0 && !response.headers.get('content-encoding')
        ? response.body.pipeThrough(new TransformStream<Uint8Array<ArrayBuffer>,BufferSource>({
          transform(chunk,controller) {bytesReceived+=chunk.byteLength;progress(Math.min(99,bytesReceived/bytesTotal*100));controller.enqueue(chunk);}
        })) : response.body;
      const wasm = measured.pipeThrough(new DecompressionStream('gzip'));
      wasmURL = URL.createObjectURL(await new Response(wasm, {headers: {'Content-Type': 'application/wasm'}}).blob());
      abort.signal.throwIfAborted();
      try {
        await ffmpeg.load({coreURL: new URL(config.coreURL, location.href).href, wasmURL});
      } catch {
        throw new Error('The media engine could not start. Reload the page or try an up-to-date browser.');
      }
      report('Processing media…');
      progress();
      const ranged=['trim-audio','trim-video','video-to-gif'].includes(options.tool);
      const duration=ranged ? options.end-options.start : sourceDuration;
      let last=0;
      if(duration && Number.isFinite(duration) && duration>0) ffmpeg.on('progress',({time})=>{
        const percent=Math.max(0,Math.min(99,(time/1000000)/duration*100));
        if(Number.isFinite(percent) && percent>=last){last=percent;progress(percent);}
      });
      await ffmpeg.writeFile('input', new Uint8Array(await file.arrayBuffer()));
      const status = await ffmpeg.exec(args, 120_000);
      if (status !== 0) throw new Error('Processing failed. Check the file, time range and codec, or try a shorter file.');
      const bytes = await ffmpeg.readFile(output);
      if (typeof bytes === 'string' || bytes.byteLength === 0) throw new Error('The selected range or track produced no usable output.');
      if (bytes.byteLength >= mediaLimit - 1024 * 1024) throw new Error('The output reached the size limit. Try a shorter range or lower quality.');
      return [{name: file.name.replace(/\.[^.]+$/, '') + '-' + options.tool + '.' + format,
        blob: new Blob([new Uint8Array(bytes)], {type: mime[format]})}];
    } catch (error) {
      if (timedOut) throw new Error('Processing timed out. Try a shorter or smaller file.');
      if (error instanceof Error) throw error;
      throw new Error('Processing failed. Check the file and codec, or try a shorter file.');
    } finally {
      clearTimeout(timer);
      if (wasmURL) URL.revokeObjectURL(wasmURL);
      ffmpeg.terminate();
    }
  })();
  return {promise, cancel};
}
