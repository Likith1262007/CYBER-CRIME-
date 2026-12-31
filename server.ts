import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
import express, { type NextFunction, type Request, type Response } from 'express';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MAX_AUDIO_BYTES = 10 * 1024 * 1024; // 10 MB decoded limit
const MAX_JSON_LIMIT = '16mb'; // accommodates ~13.3 MB base64 for 10 MB audio
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 10;

// Allowed audio MIME types normalized to formats accepted by Gemini transcription.
const MIME_NORMALIZATION_MAP: Record<string, string> = {
  'audio/mp3': 'audio/mp3',
  'audio/mpeg': 'audio/mp3',
  'audio/x-mpeg': 'audio/mp3',
  'audio/wav': 'audio/wav',
  'audio/x-wav': 'audio/wav',
  'audio/wave': 'audio/wav',
  'audio/vnd.wave': 'audio/wav',
  'audio/mp4': 'audio/mp4',
  'audio/x-m4a': 'audio/mp4',
  'audio/m4a': 'audio/mp4',
  'audio/aac': 'audio/aac',
  'audio/x-aac': 'audio/aac',
  'audio/ogg': 'audio/ogg',
  'audio/opus': 'audio/ogg',
  'audio/webm': 'audio/webm',
  'audio/flac': 'audio/flac',
  'audio/x-flac': 'audio/flac',
  'audio/aiff': 'audio/aiff',
  'audio/3gpp': 'audio/3gpp',
  'audio/amr': 'audio/amr',
};

const TRANSCRIPTION_PROMPT = [
  'Transcribe this phone call recording verbatim in its original spoken language(s).',
  'Do not translate, summarize, censor, or add commentary.',
  'Preserve Hindi/Devanagari, Hinglish, English, or Kannada words as spoken, along with exact names of banks, agencies, apps, links, UPI IDs, and spoken demands.',
  'If multiple speakers are audible, separate turns using short labels such as "Speaker 1:" and "Speaker 2:".',
  'Output only the plain-text transcript.',
].join(' ');

// Dedicated v1beta client required for gemini-3.5-transcribe.
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// In-memory sliding-window rate limiter keyed by client IP.
const requestLog = new Map<string, number[]>();

function checkRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;

  // Periodically prune stale entries to keep memory bounded.
  if (requestLog.size > 500) {
    for (const [key, timestamps] of requestLog.entries()) {
      const fresh = timestamps.filter((t) => t > cutoff);
      if (fresh.length === 0) {
        requestLog.delete(key);
      } else {
        requestLog.set(key, fresh);
      }
    }
  }

  const existing = (requestLog.get(clientKey) ?? []).filter((t) => t > cutoff);
  if (existing.length >= RATE_LIMIT_MAX_REQUESTS) {
    requestLog.set(clientKey, existing);
    return false;
  }

  existing.push(now);
  requestLog.set(clientKey, existing);
  return true;
}

function normalizeMimeType(rawMime: unknown): string | null {
  if (typeof rawMime !== 'string') return null;
  const cleaned = rawMime.split(';')[0].trim().toLowerCase();
  return MIME_NORMALIZATION_MAP[cleaned] ?? null;
}

function estimateDecodedBase64Bytes(base64: string): number {
  const len = base64.length;
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.floor((len * 3) / 4) - padding;
}

const BASE64_REGEX = /^[A-Za-z0-9+/]+={0,2}$/;

function isValidBase64Audio(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  if (value.length < 16 || value.length % 4 !== 0) return false;
  return BASE64_REGEX.test(value);
}

function extractApiErrorStatus(err: unknown): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const lower = rawMessage.toLowerCase();

  if (lower.includes('api_key_invalid') || lower.includes('api key not valid') || lower.includes('permission_denied')) {
    return {
      status: 403,
      message:
        'Transcription service key is missing or unauthorized. Please check GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('quota') || lower.includes('429')) {
    return {
      status: 429,
      message: 'Transcription service is temporarily busy. Please wait a moment and try again.',
    };
  }
  if (lower.includes('invalid_argument') || lower.includes('unsupported') || lower.includes('mime')) {
    return {
      status: 400,
      message: 'This audio format could not be decoded. Please upload a standard MP3, WAV, M4A, OGG, or WebM call recording.',
    };
  }

  return {
    status: 502,
    message: 'Unable to transcribe the audio recording right now. Please try again shortly.',
  };
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(express.json({ limit: MAX_JSON_LIMIT }));

// Baseline security headers without X-Frame-Options so the app remains iframe-compatible.
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.post('/api/transcribe', async (req: Request, res: Response) => {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  if (!checkRateLimit(clientIp)) {
    res.status(429).json({
      error: 'Too many audio uploads in a short period. Please wait a minute and try again.',
    });
    return;
  }

  if (!process.env.GEMINI_API_KEY || !process.env.GEMINI_API_KEY.trim()) {
    res.status(503).json({
      error:
        'Audio transcription is not configured because GEMINI_API_KEY is missing. Add it in Settings > Secrets and try again.',
    });
    return;
  }

  const body = req.body as Record<string, unknown> | null;
  if (!body || typeof body !== 'object') {
    res.status(400).json({ error: 'Invalid request body. Expected JSON audio payload.' });
    return;
  }

  const mimeType = normalizeMimeType(body.mimeType);
  if (!mimeType) {
    res.status(400).json({
      error: 'Unsupported audio file type. Allowed formats: MP3, WAV, M4A, AAC, OGG, WebM, FLAC, 3GP, or AMR.',
    });
    return;
  }

  const rawBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64.replace(/\s+/g, '') : '';
  if (!isValidBase64Audio(rawBase64)) {
    res.status(400).json({ error: 'Audio data is empty or invalid.' });
    return;
  }

  const byteSize = estimateDecodedBase64Bytes(rawBase64);
  if (byteSize <= 0 || byteSize > MAX_AUDIO_BYTES) {
    res.status(413).json({ error: 'Audio file exceeds the 10 MB maximum upload size.' });
    return;
  }

  try {
    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.5-transcribe',
      input: [
        {
          type: 'audio',
          data: rawBase64,
          mime_type: mimeType,
        },
        {
          type: 'text',
          text: TRANSCRIPTION_PROMPT,
        },
      ],
      store: false,
    });

    const transcript = typeof interaction.output_text === 'string' ? interaction.output_text.trim() : '';
    if (!transcript) {
      res.status(422).json({
        error: 'No clear speech was detected in this recording. Please try a clearer audio file.',
      });
      return;
    }

    // Never log raw audio or transcript contents to protect caller privacy.
    res.status(200).json({
      transcript,
      mimeType,
      bytesProcessed: byteSize,
    });
  } catch (err) {
    const mapped = extractApiErrorStatus(err);
    console.error(`[transcribe] Upstream error (status ${mapped.status})`);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// Handle malformed JSON and oversized request payloads cleanly.
app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (err && typeof err === 'object' && 'type' in err) {
    const expressErr = err as { type?: string };
    if (expressErr.type === 'entity.too.large') {
      res.status(413).json({ error: 'Audio file exceeds the 10 MB maximum upload size.' });
      return;
    }
    if (expressErr.type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Malformed JSON request payload.' });
      return;
    }
  }
  next(err);
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (req: Request, res: Response, next: NextFunction) => {
        if (req.path.startsWith('/api/')) {
          next();
          return;
        }
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CyberShield server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CyberShield server:', err);
  process.exit(1);
});
