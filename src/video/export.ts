import {
  AudioBufferSource,
  BufferTarget,
  CanvasSource,
  getFirstEncodableAudioCodec,
  getFirstEncodableVideoCodec,
  Mp4OutputFormat,
  Output,
  QUALITY_HIGH,
} from 'mediabunny'
import type { Ctx } from './scenes'

export type Format = { name: string; w: number; h: number }

export const formats: [Format, ...Format[]] = [
  { name: '9:16 (Stories, TikTok)', w: 1080, h: 1920 },
  { name: '1:1 (Feed)', w: 1080, h: 1080 },
  { name: '16:9 (YouTube)', w: 1920, h: 1080 },
]

const FPS = 30
const SAMPLE_RATE = 48000

/** Plays the track from `from` seconds, fading out at the video's end. Shared by preview and export. */
export function playAudio(ctx: BaseAudioContext, buffer: AudioBuffer, from: number, duration: number) {
  const left = duration - from
  const src = ctx.createBufferSource()
  const gain = ctx.createGain()
  src.buffer = buffer
  gain.gain.setValueAtTime(1, ctx.currentTime + Math.max(0, left - 1.5))
  gain.gain.linearRampToValueAtTime(0, ctx.currentTime + left)
  src.connect(gain).connect(ctx.destination)
  src.start(ctx.currentTime, from, left)
  return src
}

export async function exportMp4(
  draw: (ctx: Ctx, t: number) => void,
  duration: number,
  w: number,
  h: number,
  audio: AudioBuffer | null,
  onProgress: (p: number) => void,
) {
  // shortcut: WebCodecs only, no MediaRecorder fallback; add one if browsers without VideoEncoder matter.
  if (typeof VideoEncoder === 'undefined') throw new Error("This browser can't encode video. Try a recent Chrome, Edge or Safari.")
  const videoCodec = await getFirstEncodableVideoCodec(['avc', 'hevc', 'vp9', 'av1'], { width: w, height: h })
  if (!videoCodec) throw new Error(`This browser can't encode ${w}×${h} video.`)
  const audioCodec = audio && (await getFirstEncodableAudioCodec(['aac', 'opus'], { numberOfChannels: 2, sampleRate: SAMPLE_RATE }))
  if (audio && !audioCodec) throw new Error("This browser can't encode audio. Remove the soundtrack to export.")

  let mixed: AudioBuffer | null = null
  if (audio) {
    const offline = new OfflineAudioContext(2, Math.ceil(duration * SAMPLE_RATE), SAMPLE_RATE)
    playAudio(offline, audio, 0, duration)
    mixed = await offline.startRendering()
  }

  const canvas = new OffscreenCanvas(w, h)
  const ctx = canvas.getContext('2d')!
  const output = new Output({ format: new Mp4OutputFormat(), target: new BufferTarget() })
  const video = new CanvasSource(canvas, { codec: videoCodec, quality: QUALITY_HIGH })
  output.addVideoTrack(video, { frameRate: FPS })
  const sound = audioCodec ? new AudioBufferSource({ codec: audioCodec, quality: QUALITY_HIGH }) : null
  if (sound) output.addAudioTrack(sound)

  try {
    await output.start()
    const frames = Math.ceil(duration * FPS)
    for (let i = 0; i < frames; i++) {
      draw(ctx, i / FPS)
      await video.add(i / FPS, 1 / FPS)
      onProgress((i + 1) / frames)
    }
    if (sound && mixed) await sound.add(mixed)
    await output.finalize()
  } catch (e) {
    await output.cancel()
    throw e
  }
  return new Blob([output.target.buffer!], { type: 'video/mp4' })
}
