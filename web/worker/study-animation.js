import animation from './study-animation-data.json';

const route = '/api/media/study-animation';
const privateMedia = {'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};

export function studyAnimation(story, scriptHash) {
  if (story !== animation.id || scriptHash !== animation.scriptHash) return null;
  return {
    url: route,
    captions: route + '/captions',
    poster: route + '/poster',
    transcript: animation.transcript,
    voice_credit: 'Piper Cori voice · Cori Samuel / LibriVox · Hi-Fi TTS (CC BY 4.0)',
    voice_credit_url: 'https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_GB/cori/medium/MODEL_CARD',
    disclosure: 'Animated evidence timeline with AI-generated backgrounds and synthetic narration · Private research preview',
  };
}

let video;
export function studyAnimationResponse(request, path) {
  const head = request.method === 'HEAD';
  if (path === route + '/captions') {
    return new Response(head ? null : animation.captions, {headers:{...privateMedia,'Content-Type':'text/vtt; charset=utf-8'}});
  }
  if (path === route + '/poster') {
    return new Response(head ? null : Uint8Array.from(atob(animation.poster), c => c.charCodeAt(0)), {headers:{...privateMedia,'Content-Type':'image/jpeg'}});
  }

  video ??= Uint8Array.from(atob(animation.video), c => c.charCodeAt(0));
  const size = video.byteLength;
  const headers = new Headers({...privateMedia,'Content-Type':'video/mp4','Accept-Ranges':'bytes'});
  let start = 0, end = size - 1, status = 200;
  const range = request.headers.get('Range');
  if (range !== null) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (match?.[1]) {
      start = Number(match[1]);
      if (match[2]) end = Math.min(Number(match[2]), end);
    } else if (match?.[2] && Number(match[2]) > 0) {
      start = Math.max(0, size - Number(match[2]));
    } else {
      start = size;
    }
    if (start > end) {
      headers.set('Content-Range', 'bytes */' + size);
      return new Response(null, {status:416,headers});
    }
    status = 206;
    headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + size);
  }

  headers.set('Content-Length', String(end - start + 1));
  return new Response(head ? null : video.subarray(start, end + 1), {status,headers});
}
