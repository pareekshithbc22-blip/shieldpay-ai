import { convertPicture } from "./api.js";

export const PICTURE_ACCEPT = "image/*,.heic,.heif,.avif,.tif,.tiff,.bmp,.svg";
const MAX_SIDE = 3000;

function openWithTag(file) {
  return new Promise((resolve, reject) => {
    // Some computers do not tell the browser what an SVG file is.
    const url = URL.createObjectURL(/\.svg$/i.test(file.name ?? "") ? new Blob([file], { type: "image/svg+xml" }) : file);
    const image = new Image();
    image.onload = () => resolve({ image, width: image.naturalWidth || 1200, height: image.naturalHeight || 1200, close: () => URL.revokeObjectURL(url) });
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error("not opened")); };
    image.src = url;
  });
}

async function openBitmap(file) {
  const image = await createImageBitmap(file);
  return { image, width: image.width, height: image.height, close: () => image.close() };
}

/** Open any kind of picture. The browser tries first, then the app's own server. */
export async function openPicture(file) {
  for (const open of [openBitmap, openWithTag]) {
    try {
      return await open(file);
    } catch {
      // Try the next way.
    }
  }
  return openBitmap(await convertPicture(file));
}

/** The same picture as a JPEG that every browser can show and the server can read. */
export async function asJpeg(file) {
  const picture = await openPicture(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(picture.width * scale));
  canvas.height = Math.max(1, Math.round(picture.height * scale));
  const context = canvas.getContext("2d");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(picture.image, 0, 0, canvas.width, canvas.height);
  picture.close();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
  return new File([blob], "picture.jpg", { type: "image/jpeg" });
}
