export interface MediaOptions {
  tool: string;
  format: string;
  start: number;
  end: number;
  quality: string;
}

export const mediaLimit = 64 * 1024 * 1024;
const mp4 = ['-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p',
  '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', '-c:a', 'aac', '-movflags', '+faststart'];

export function mediaCommand(options: MediaOptions) {
  const {tool, start, end} = options;
  const range = ['trim-audio', 'trim-video', 'video-to-gif'].includes(tool);
  if (range && (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start)) {
    throw new Error('Enter an end time greater than the start time.');
  }
  if (tool === 'video-to-gif' && end - start > 15) throw new Error('Choose a GIF range of 15 seconds or less.');
  const args = ['-abort_on', 'empty_output', '-xerror', ...(range ? ['-ss', String(start)] : []), '-i', 'input',
    ...(range ? ['-t', String(end - start)] : [])];
  const video = ['-map', '0:v:0', '-map', '0:a:0?'];
  let format: string;
  switch (tool) {
    case 'trim-audio':
    case 'extract-audio':
      format = options.format === 'wav' ? 'wav' : 'mp3';
      args.push('-map', '0:a:0', '-vn', ...(format === 'wav' ? ['-c:a', 'pcm_s16le'] : ['-c:a', 'libmp3lame', '-q:a', '2']));
      break;
    case 'trim-video':
    case 'compress-video':
    case 'convert-video': {
      format = tool === 'convert-video' && options.format === 'webm' ? 'webm' : 'mp4';
      const crf = tool === 'compress-video' && ['23', '28', '34'].includes(options.quality) ? options.quality : '23';
      args.push(...video, ...(format === 'webm'
        ? ['-c:v', 'libvpx', '-threads', '1', '-b:v', '1M', '-crf', '12', '-deadline', 'good', '-cpu-used', '4', '-c:a', 'libopus']
        : [...mp4, '-crf', crf]));
      break;
    }
    case 'video-to-gif':
      format = 'gif';
      args.push('-an', '-filter_complex',
        '[0:v:0]fps=12,scale=min(480\\,iw):-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse', '-loop', '0');
      break;
    default:
      throw new Error('Unknown media tool.');
  }
  return {args: [...args, '-fs', String(mediaLimit), 'output.' + format], format};
}

