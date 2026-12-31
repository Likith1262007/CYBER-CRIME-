export const MAX_AUDIO_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export const SUPPORTED_AUDIO_EXTENSIONS = [
  '.mp3',
  '.wav',
  '.m4a',
  '.aac',
  '.ogg',
  '.webm',
  '.flac',
  '.3gp',
  '.amr',
] as const;

const MIME_BY_EXTENSION: Record<string, string> = {
  '.mp3': 'audio/mp3',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/aac',
  '.ogg': 'audio/ogg',
  '.webm': 'audio/webm',
  '.flac': 'audio/flac',
  '.3gp': 'audio/3gpp',
  '.amr': 'audio/amr',
};

const ALLOWED_CLIENT_MIMES: Record<string, string> = {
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

export interface ValidatedAudioMeta {
  ok: true;
  mimeType: string;
}

export interface InvalidAudioMeta {
  ok: false;
  reason: string;
}

export function resolveAudioMimeType(fileName: string, rawType: string): string | null {
  const cleanedType = rawType.split(';')[0].trim().toLowerCase();
  if (cleanedType && ALLOWED_CLIENT_MIMES[cleanedType]) {
    return ALLOWED_CLIENT_MIMES[cleanedType];
  }
  const dotIndex = fileName.lastIndexOf('.');
  if (dotIndex !== -1) {
    const ext = fileName.slice(dotIndex).toLowerCase();
    if (MIME_BY_EXTENSION[ext]) {
      return MIME_BY_EXTENSION[ext];
    }
  }
  return null;
}

export function validateAudioFile(file: {
  name: string;
  type: string;
  size: number;
}): ValidatedAudioMeta | InvalidAudioMeta {
  if (!file || file.size <= 0) {
    return { ok: false, reason: 'Selected file is empty. Please choose a valid call recording.' };
  }
  if (file.size > MAX_AUDIO_FILE_BYTES) {
    return {
      ok: false,
      reason: `File is too large (${formatFileSize(file.size)}). Maximum allowed size is 10 MB.`,
    };
  }
  const mimeType = resolveAudioMimeType(file.name, file.type);
  if (!mimeType) {
    return {
      ok: false,
      reason: 'Unsupported audio format. Please upload an MP3, WAV, M4A, AAC, OGG, WebM, FLAC, 3GP, or AMR file.',
    };
  }
  return { ok: true, mimeType };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      if (commaIdx === -1) {
        reject(new Error('Could not read audio file data.'));
        return;
      }
      resolve(result.slice(commaIdx + 1));
    };
    reader.onerror = () => reject(new Error('Failed to read the selected audio file.'));
    reader.readAsDataURL(file);
  });
}
