import { run, supabase } from './supabase';
import { publicId, isVideo } from '../../src/lib/media';

const MB = 1024 * 1024;
const MAX_VIDEO = 40; // MB: Cloudinary's free plan can't convert bigger videos for the website

/** Signed permission for one upload or delete, or null when Cloudinary isn't connected yet. */
const sign = (deleteId) => run(supabase.rpc('cloudinary_sign', deleteId ? { p_delete: deleteId } : {}));

const toBlob = (canvas, type) => new Promise((done) => canvas.toBlob(done, type, 0.85));

/** Phone photos are often over 10 MB: shrink them before sending. */
async function shrink(file) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new Error(`"${file.name}" could not be opened. Please use a JPG, PNG or WebP photo.`);
  }
  const scale = Math.min(1, 2200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  // Some iPhones can't write WebP and hand back a huge PNG; use JPEG there
  const webp = await toBlob(canvas, 'image/webp');
  return webp?.type === 'image/webp' ? webp : toBlob(canvas, 'image/jpeg');
}

function send(address, form, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest(); // fetch can't report upload progress
    xhr.open('POST', address);
    xhr.responseType = 'json';
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onerror = () => reject(new Error('The upload stopped. Check your internet and try again.'));
    xhr.onload = () =>
      xhr.status === 200
        ? resolve(xhr.response)
        : reject(new Error(`Cloudinary refused the file: ${xhr.response?.error?.message ?? xhr.status}`));
    xhr.send(form);
  });
}

const formOf = (signed, file) => {
  const form = new FormData();
  Object.entries(signed.fields).forEach(([k, v]) => form.append(k, v));
  if (file) form.append('file', file);
  return form;
};

/** Uploads a photo or video. Returns { url, portrait }. */
export async function upload(file, onProgress = () => {}) {
  const isFilm = file.type.startsWith('video/');
  if (isFilm && file.size > MAX_VIDEO * MB) {
    throw new Error(`This video is ${Math.ceil(file.size / MB)} MB. Please use one under ${MAX_VIDEO} MB (about 15 to 30 seconds).`);
  }
  const body = isFilm ? file : await shrink(file);
  const signed = await sign();
  if (!signed) throw new Error('Photo storage is not connected yet. See step 6 in supabase/README.md.');
  const done = await send(`https://api.cloudinary.com/v1_1/${signed.cloud}/${isFilm ? 'video' : 'image'}/upload`, formOf(signed, body), onProgress);
  return { url: done.secure_url, portrait: done.height >= done.width };
}

/** Deletes a file nothing uses any more. A leftover file does no harm, so failure is ignored. */
export async function discard(url) {
  if (!url) return;
  try {
    const signed = await sign(publicId(url));
    if (signed) await fetch(`https://api.cloudinary.com/v1_1/${signed.cloud}/${isVideo(url) ? 'video' : 'image'}/destroy`, { method: 'POST', body: formOf(signed) });
  } catch { /* see above */ }
}
