import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatFileSize,
  MAX_AUDIO_FILE_BYTES,
  resolveAudioMimeType,
  validateAudioFile,
} from '../src/utils/audioValidation.ts';

test('audioValidation accepts standard and browser-aliased audio MIME types', () => {
  assert.equal(resolveAudioMimeType('call.mp3', 'audio/mpeg'), 'audio/mp3');
  assert.equal(resolveAudioMimeType('call.wav', 'audio/x-wav'), 'audio/wav');
  assert.equal(resolveAudioMimeType('call.m4a', 'audio/x-m4a'), 'audio/mp4');
  assert.equal(resolveAudioMimeType('call.webm', 'audio/webm;codecs=opus'), 'audio/webm');
  assert.equal(resolveAudioMimeType('call.ogg', 'audio/ogg'), 'audio/ogg');
});

test('audioValidation falls back to extension when browser omits MIME type', () => {
  assert.equal(resolveAudioMimeType('recording.mp3', ''), 'audio/mp3');
  assert.equal(resolveAudioMimeType('recording.M4A', ''), 'audio/mp4');
  assert.equal(resolveAudioMimeType('recording.amr', ''), 'audio/amr');
  assert.equal(resolveAudioMimeType('recording.3gp', ''), 'audio/3gpp');
});

test('audioValidation rejects non-audio files, empty files, and files over 10 MB', () => {
  assert.equal(resolveAudioMimeType('malware.apk', 'application/vnd.android.package-archive'), null);
  assert.equal(resolveAudioMimeType('notes.txt', 'text/plain'), null);

  const empty = validateAudioFile({ name: 'call.mp3', type: 'audio/mp3', size: 0 });
  assert.equal(empty.ok, false);

  const oversized = validateAudioFile({
    name: 'long-call.wav',
    type: 'audio/wav',
    size: MAX_AUDIO_FILE_BYTES + 1,
  });
  assert.equal(oversized.ok, false);

  const valid = validateAudioFile({ name: 'cbi-call.m4a', type: 'audio/x-m4a', size: 512_000 });
  assert.deepEqual(valid, { ok: true, mimeType: 'audio/mp4' });
});

test('formatFileSize renders readable B, KB, and MB units', () => {
  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(2048), '2.0 KB');
  assert.equal(formatFileSize(2 * 1024 * 1024), '2.00 MB');
});
