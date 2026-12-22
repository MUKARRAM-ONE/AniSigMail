const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
/** Enough for the largest picture in a signature on a sharp screen. */
export const MAX_SIDE = 384;
const ACCEPTED = ["image/png", "image/jpeg", "image/gif", "image/webp"];
export const ACCEPTED_IMAGES = ACCEPTED.join(",");

export function toDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("The picture could not be read."));
    reader.readAsDataURL(blob);
  });
}

/** Shrinks a picture on this device to the size a signature needs. */
export async function readPicture(file: File): Promise<string> {
  if (!ACCEPTED.includes(file.type)) throw new Error("Choose a PNG, JPEG, GIF or WebP image.");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("Choose an image smaller than 10 MB.");
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("That image could not be read. Try saving it again as a PNG or JPEG.");
  });
  const scale = Math.min(1, MAX_SIDE / Math.min(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser cannot resize images.");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/webp", 0.9);
}

export function download(name: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement("a"), { href: url, download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
