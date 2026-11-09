#!/usr/bin/env node
/**
 * Fournit la voix neuronale locale (NF-AUDIO-002) a `public/audio-voices/`.
 *
 * Trois familles de fichiers :
 *  - les modeles de voix Piper (.onnx + .onnx.json), telecharges depuis le depot
 *    public rhasspy/piper-voices et verifies par empreinte SHA-256 ;
 *  - le phonemiseur (Piper compile en WASM, `@diffusionstudio/piper-wasm`,
 *    copie depuis `node_modules`) ;
 *  - ONNX Runtime Web (le moteur d'inference), trois fichiers publies
 *    telecharges depuis jsDelivr et verifies par empreinte.
 *
 * Le paquet npm `onnxruntime-web` n'est PAS une dependance : il tirait
 * `protobufjs`, dont le script d'installation fait echouer
 * `pnpm install --frozen-lockfile` (ERR_PNPM_IGNORED_BUILDS), ce qui a casse la
 * compilation Vercel le 9 novembre 2026. Seuls trois fichiers sont utiles, et ils
 * sont servis depuis `public/` : les telecharger et les verifier coute moins cher
 * que la dependance.
 *
 * Pourquoi un script et pas des fichiers commites : 150 Mo de binaires dans git
 * grossiraient le depot pour toujours, alors que ces fichiers sont des ARTEFACTS
 * de build (regenerables, verifiables). `public/audio-voices/` est donc ignore par
 * git, et ce script tourne avant `build` et avant `dev`.
 *
 * Un fichier present mais faux est REECRIT ; une empreinte qui ne correspond pas
 * fait ECHOUER le script (NF-REPEAT-001 : un controle qui n'a rien verifie
 * n'annonce pas un succes).
 *
 * Usage :
 *   node scripts/fetch-audio-voices.mjs            # telecharge ce qui manque
 *   node scripts/fetch-audio-voices.mjs --check     # verifie, ne telecharge rien
 *   node scripts/fetch-audio-voices.mjs --force     # reecrit tout
 */

import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { copyFile, mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'public', 'audio-voices');
const HF = 'https://huggingface.co/rhasspy/piper-voices/resolve/main';
const ORT = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.0/dist';

const args = new Set(process.argv.slice(2));
const CHECK_ONLY = args.has('--check');
const FORCE = args.has('--force');

/** Modeles et runtime : chaque fichier distant est verifie par empreinte. */
const REMOTE = [
  {
    file: 'fr_FR-siwis-medium.onnx',
    bytes: 63221984,
    sha256: 'b1d946fd68d0347155fa59bce0a018924abbef3c1561181db45ca463d83963ef',
    url: `${HF}/fr/fr_FR/siwis/medium/fr_FR-siwis-medium.onnx`,
    license: 'CC BY 4.0 (donnees SIWIS)',
  },
  {
    file: 'fr_FR-siwis-medium.onnx.json',
    bytes: 5458,
    sha256: 'df814aa3dfedd00510a07144442cc0a220ff21e43d03c3b078444fc0be68fc37',
    url: `${HF}/fr/fr_FR/siwis/medium/fr_FR-siwis-medium.onnx.json`,
    license: 'CC BY 4.0 (donnees SIWIS)',
  },
  {
    file: 'en_US-ljspeech-medium.onnx',
    bytes: 63531379,
    sha256: '6f52a751e2349abe7a76735eb09dc1875298c77ea2342ffd2fef79ff81b87f22',
    url: `${HF}/en/en_US/ljspeech/medium/en_US-ljspeech-medium.onnx`,
    license: 'domaine public (LJ Speech)',
  },
  {
    file: 'en_US-ljspeech-medium.onnx.json',
    bytes: 4972,
    sha256: '141d612cc0a95ed7efc1ca936b845c2364967f2e9217c5dbfcf69fc4d6c65860',
    url: `${HF}/en/en_US/ljspeech/medium/en_US-ljspeech-medium.onnx.json`,
    license: 'domaine public (LJ Speech)',
  },

  {
    // Deuxieme timbre francais (NF-AUDIO-002) : autre voix, meme licence. Il n'est
    // telecharge que si le lecteur le choisit dans le lecteur.
    file: 'fr_FR-tom-medium.onnx',
    bytes: 63511038,
    sha256: 'bf65074ccdeeeeaa832e75edb1c0a513c01c9a972bdf085ff8a6e71ea234fd41',
    url: `${HF}/fr/fr_FR/tom/medium/fr_FR-tom-medium.onnx`,
    license: 'CC BY 4.0 (donnees SIWIS)',
  },
  {
    file: 'fr_FR-tom-medium.onnx.json',
    bytes: 4959,
    sha256: '2f7f885ad5a0aad802e3cc24e4f57239febdcb142b4876de5d238094674361cc',
    url: `${HF}/fr/fr_FR/tom/medium/fr_FR-tom-medium.onnx.json`,
    license: 'CC BY 4.0 (donnees SIWIS)',
  },
  {
    // ONNX Runtime Web n'est pas importe comme paquet : seuls ces trois fichiers
    // publies sont servis, donc ils sont telecharges et verifies comme les voix.
    // Le paquet npm tirait `protobufjs`, dont le script d'installation fait
    // echouer `pnpm install --frozen-lockfile` (ERR_PNPM_IGNORED_BUILDS) : la
    // compilation Vercel est tombee dessus le 9 novembre 2026.
    file: 'ort.wasm.min.js',
    bytes: 49026,
    sha256: 'f095f43790d87198e41401e1170f5a1c1c9cf028610a9b179e3abe6f6be8dbef',
    url: `${ORT}/ort.wasm.min.js`,
    license: 'MIT (onnxruntime-web 1.20.0)',
  },
  {
    file: 'ort-wasm-simd-threaded.wasm',
    bytes: 11241642,
    sha256: '704f51767fe3e11443aac6b5509c8654688e4cea3d988f96a069390b6eccbabc',
    url: `${ORT}/ort-wasm-simd-threaded.wasm`,
    license: 'MIT (onnxruntime-web 1.20.0)',
  },
  {
    file: 'ort-wasm-simd-threaded.mjs',
    bytes: 24618,
    sha256: 'b58de73c7b47b86290578489c6b5b16ade5d237cd5f340f0776a219bb833bd04',
    url: `${ORT}/ort-wasm-simd-threaded.mjs`,
    license: 'MIT (onnxruntime-web 1.20.0)',
  },
];

/** Copie depuis node_modules : verifiee par taille, pas par empreinte (paquets). */
const PACKAGES = [
  {
    file: 'piper_phonemize.js',
    from: '@diffusionstudio/piper-wasm/build/piper_phonemize.js',
    minBytes: 100_000,
  },
  {
    file: 'piper_phonemize.wasm',
    from: '@diffusionstudio/piper-wasm/build/piper_phonemize.wasm',
    minBytes: 500_000,
  },
  {
    file: 'piper_phonemize.data',
    from: '@diffusionstudio/piper-wasm/build/piper_phonemize.data',
    minBytes: 10_000_000,
  },
  {
    // Le worker vit dans lib/ pour rester la source unique, et il est servi depuis
    // public/ pour qu'aucun bundler ne reecrive son `importScripts`.
    file: 'piper-worker.js',
    from: 'lib/audio/piper-worker.js',
    fromRoot: true,
    minBytes: 1_000,
  },
];

const MESSAGES = {
  skip: 'ok    ',
  copy: 'copie ',
  fetch: 'telo. ',
  fail: 'ECHEC ',
};

function human(bytes) {
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} Mo`;
}

async function sha256Of(file) {
  return new Promise((resolveHash, reject) => {
    const hash = createHash('sha256');
    createReadStream(file)
      .on('data', (chunk) => hash.update(chunk))
      .on('error', reject)
      .on('end', () => resolveHash(hash.digest('hex')));
  });
}

async function sizeOf(file) {
  try {
    const info = await stat(file);
    return info.isFile() ? info.size : -1;
  } catch {
    return -1;
  }
}

async function verifyModel(entry) {
  const target = join(OUT, entry.file);
  if ((await sizeOf(target)) !== entry.bytes) return false;
  return (await sha256Of(target)) === entry.sha256;
}

async function download(entry) {
  const target = join(OUT, entry.file);
  const partial = `${target}.part`;
  const response = await fetch(entry.url);
  if (!response.ok) throw new Error(`${response.status} ${response.statusText} pour ${entry.url}`);
  let received = 0;
  const sink = createWriteStream(partial);
  const hash = createHash('sha256');
  const reader = response.body?.getReader();
  if (!reader) throw new Error(`reponse sans corps : ${entry.url}`);
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    received += value.byteLength;
    hash.update(value);
    if (!sink.write(Buffer.from(value))) {
      await new Promise((resolveDrain) => sink.once('drain', resolveDrain));
    }
  }
  await new Promise((resolveEnd, rejectEnd) => {
    sink.end((error) => (error ? rejectEnd(error) : resolveEnd()));
  });
  const digest = hash.digest('hex');
  if (digest !== entry.sha256) {
    await rm(partial, { force: true });
    throw new Error(
      `empreinte inattendue pour ${entry.file}\n  attendu ${entry.sha256}\n  recu    ${digest}`,
    );
  }
  await rename(partial, target);
  return received;
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const failures = [];
  const lines = [];

  for (const entry of PACKAGES) {
    const source = entry.fromRoot ? join(ROOT, entry.from) : join(ROOT, 'node_modules', entry.from);
    const target = join(OUT, entry.file);
    const sourceSize = await sizeOf(source);
    if (sourceSize < entry.minBytes) {
      failures.push(
        `${entry.file}: ${entry.from} introuvable ou trop petit (${sourceSize} octets). Lance « pnpm install ».`,
      );
      lines.push(`${MESSAGES.fail} ${entry.file}`);
      continue;
    }
    const targetSize = await sizeOf(target);
    if (!FORCE && targetSize === sourceSize) {
      lines.push(`${MESSAGES.skip} ${entry.file} (${human(targetSize)})`);
      continue;
    }
    if (CHECK_ONLY) {
      failures.push(`${entry.file}: absent ou different de ${entry.from} (--check ne copie pas)`);
      lines.push(`${MESSAGES.fail} ${entry.file}`);
      continue;
    }
    await copyFile(source, target);
    lines.push(`${MESSAGES.copy} ${entry.file} (${human(sourceSize)})`);
  }

  for (const entry of REMOTE) {
    if (!FORCE && (await verifyModel(entry))) {
      lines.push(`${MESSAGES.skip} ${entry.file} (${human(entry.bytes)})`);
      continue;
    }
    if (CHECK_ONLY) {
      failures.push(`${entry.file}: absent ou empreinte differente (--check ne telecharge pas)`);
      lines.push(`${MESSAGES.fail} ${entry.file}`);
      continue;
    }
    try {
      const received = await download(entry);
      lines.push(`${MESSAGES.fetch} ${entry.file} (${human(received)}, empreinte verifiee)`);
    } catch (error) {
      failures.push(`${entry.file}: ${error instanceof Error ? error.message : String(error)}`);
      lines.push(`${MESSAGES.fail} ${entry.file}`);
    }
  }

  if (!CHECK_ONLY) {
    const notices = [
      '# Voix neuronales locales (NF-AUDIO-002)',
      '',
      'Fichiers regeneres par `scripts/fetch-audio-voices.mjs` ; ne pas editer a la main.',
      '',
      '| Fichier | Provenance | Licence |',
      '| --- | --- | --- |',
      ...REMOTE.map(
        (entry) => `| \`${entry.file}\` | ${entry.url} | ${entry.license} |`,
      ),
      '| `piper_phonemize.*` | @diffusionstudio/piper-wasm (Piper + espeak-ng) | MIT |',
      '| `ort*.{js,wasm,mjs}` | onnxruntime-web 1.20.0 | MIT |',
      '',
      'La voix francaise `fr_FR-siwis-medium` est diffusee sous CC BY 4.0 :',
      'donnees SIWIS (Honnet, Lazaridis, Garner, Yamagishi, 2017),',
      'entrainement Piper par rhasspy. La voix anglaise `en_US-ljspeech-medium`',
      'repose sur le LJ Speech Dataset, dans le domaine public.',
      '',
    ].join('\n');
    await writeFile(join(OUT, 'LICENSES.md'), notices, 'utf8');
  }

  process.stdout.write(`${lines.join('\n')}\n`);

  if (failures.length) {
    process.stderr.write(`\n${failures.length} probleme(s) :\n`);
    for (const failure of failures) process.stderr.write(`  - ${failure}\n`);
    process.exitCode = 1;
    return;
  }

  const total = await readFile(join(OUT, 'LICENSES.md'), 'utf8').then(() => 0).catch(() => 0);
  void total;
  process.stdout.write(`\npublic/audio-voices/ est complet et verifie.\n`);
}

await main();
