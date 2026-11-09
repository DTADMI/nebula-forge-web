/**
 * Local neural voice worker (NF-AUDIO-002).
 *
 * Runs Piper (VITS) through ONNX Runtime Web, entirely on the reader's device:
 * the text never leaves the browser, nothing is generated on a server, and no
 * audio file is stored. It exists because the machine, not the page, decides the
 * quality of the browser speech engine: on Linux every browser is routed to
 * speech-dispatcher's default module, which is espeak-ng, whose voice is
 * mechanical by construction (measured 2026-10-19 and again 2026-11-09).
 *
 * WHY A CLASSIC WORKER LOADED FROM /audio-voices
 * - A classic worker can `importScripts`, so the phonemizer (an Emscripten UMD
 *   script) and ONNX Runtime (a UMD bundle) are used as published: no bundler
 *   rewriting of their internal `import()` of `ort-wasm-simd-threaded.mjs`, which
 *   is exactly what fails when a bundler touches it.
 * - Serving it from `public/` keeps this file identical for every host (NFW,
 *   Ascent Legacy, StoryForge) and testable without the app build.
 * - The model is transferred in, not fetched here: the page owns the download,
 *   its progress bar and its cache (Cache API), and nothing is downloaded twice.
 *
 * Protocol (main thread -> worker)
 *   { id, type: 'init', model: ArrayBuffer, config: object }  (model transferred)
 *   { id, type: 'synth', text: string, lengthScale: number }
 * Answers:
 *   { id, ok: true, ...stats } | { id, ok: false, error: string }
 *
 * Measured on Pop!_OS 24.04, 2026-11-09 (fr_FR-siwis-medium, 1 thread, no
 * cross-origin isolation): 6.6 s of audio in ~1.1 s of inference (RTF 0.17),
 * identical in Firefox 155, Chromium and WebKit.
 */

/* global ort, createPiperPhonemize */

const BASE = new URL('./', self.location.href).href;

let session = null;
let modelConfig = null;

/** 16-bit PCM -> WAV container. Built by hand so a failure is truthful. */
function pcmToWav(pcm, sampleRate) {
  const buffer = new ArrayBuffer(44 + pcm.length * 2);
  const view = new DataView(buffer);
  const writeString = (offset, text) => {
    for (let i = 0; i < text.length; i += 1) view.setUint8(offset + i, text.charCodeAt(i));
  };
  writeString(0, 'RIFF');
  view.setUint32(4, 36 + pcm.length * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, pcm.length * 2, true);
  let offset = 44;
  for (let i = 0; i < pcm.length; i += 1) {
    const sample = Math.max(-1, Math.min(1, pcm[i]));
    view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
    offset += 2;
  }
  return buffer;
}

/** Text -> phoneme ids, through the Piper phonemizer compiled to WASM. */
function phonemize(text, espeakVoice) {
  return new Promise((resolve, reject) => {
    createPiperPhonemize({
      print: (data) => resolve(JSON.parse(data).phoneme_ids),
      printErr: (message) => reject(new Error(String(message))),
      locateFile: (url) => {
        if (url.endsWith('.wasm')) return `${BASE}piper_phonemize.wasm`;
        if (url.endsWith('.data')) return `${BASE}piper_phonemize.data`;
        return url;
      },
    }).then((module) => {
      module.callMain([
        '-l',
        espeakVoice,
        '--input',
        JSON.stringify([{ text: text.trim() }]),
        '--espeak_data',
        '/espeak-ng-data',
      ]);
    });
  });
}

self.onmessage = async (event) => {
  const { id, type, text, lengthScale, model, config } = event.data;
  try {
    if (type === 'init') {
      if (session) {
        self.postMessage({ id, ok: true, reused: true });
        return;
      }
      importScripts(`${BASE}ort.wasm.min.js`);
      ort.env.wasm.wasmPaths = BASE;
      // One thread: SharedArrayBuffer needs cross-origin isolation, which the
      // site does not claim (and should not, for a reading feature). Single
      // threaded measured 0.17 RTF, so the isolation cost buys nothing.
      ort.env.wasm.numThreads = 1;
      ort.env.logLevel = 'error';
      importScripts(`${BASE}piper_phonemize.js`);
      modelConfig = config;
      session = await ort.InferenceSession.create(model);
      self.postMessage({ id, ok: true, sampleRate: modelConfig.audio.sample_rate });
      return;
    }

    if (type === 'synth') {
      if (!session) throw new Error('neural voice not initialised');
      const ids = await phonemize(text, modelConfig.espeak.voice);
      if (!ids || !ids.length) throw new Error('no phonemes');
      const feeds = {
        input: new ort.Tensor('int64', ids.map((value) => BigInt(value)), [1, ids.length]),
        input_lengths: new ort.Tensor('int64', [BigInt(ids.length)]),
        // Piper: [noise_scale, length_scale, noise_w]. `length_scale` is the
        // speaking rate: 1 = the voice's natural pace, 0.5 = twice as fast.
        scales: new ort.Tensor('float32', [
          modelConfig.inference.noise_scale,
          Number.isFinite(lengthScale) && lengthScale > 0 ? lengthScale : modelConfig.inference.length_scale,
          modelConfig.inference.noise_w,
        ]),
      };
      const output = await session.run(feeds);
      const pcm = output.output.data;
      const sampleRate = modelConfig.audio.sample_rate;
      const wav = pcmToWav(pcm, sampleRate);
      self.postMessage(
        {
          id,
          ok: true,
          wav,
          sampleRate,
          audioSeconds: Number((pcm.length / sampleRate).toFixed(2)),
        },
        [wav],
      );
      return;
    }

    throw new Error(`unknown request: ${String(type)}`);
  } catch (error) {
    self.postMessage({
      id,
      ok: false,
      error: String(error && error.message ? error.message : error).slice(0, 400),
    });
  }
};
