import { isAuthenticated } from "@/lib/auth";
import { uploadToZipline } from "@/lib/zipline";

/**
 * Receives one image (or one video, for the "Vidéos à la une" section) from the backoffice and forwards it to Zipline.
 * A route handler is used instead of a server action because actions cap request bodies at 1 MB.
 */

const MAX_IMAGE_BYTES = 20 * 1024 * 1024;
const MAX_VIDEO_BYTES = 300 * 1024 * 1024;
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"]);
const VIDEO_TYPES = new Set(["video/mp4", "video/webm", "video/quicktime"]);

export async function POST(request: Request) {
  if (!(await isAuthenticated())) {
    return Response.json({ error: "Session expirée, reconnectez-vous." }, { status: 401 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return Response.json({ error: "Aucun fichier reçu." }, { status: 400 });
  }
  const isVideo = VIDEO_TYPES.has(file.type);
  if (!isVideo && !IMAGE_TYPES.has(file.type)) {
    return Response.json(
      { error: "Format non pris en charge (JPG, PNG, WebP, AVIF, GIF, ou vidéo MP4, WebM, MOV)." },
      { status: 415 },
    );
  }
  if (!isVideo && file.size > MAX_IMAGE_BYTES) {
    return Response.json({ error: "Image trop lourde (20 Mo maximum)." }, { status: 413 });
  }
  if (isVideo && file.size > MAX_VIDEO_BYTES) {
    return Response.json({ error: "Vidéo trop lourde (300 Mo maximum)." }, { status: 413 });
  }

  try {
    const uploaded = await uploadToZipline(file);
    return Response.json({ url: uploaded.url, fileId: uploaded.id });
  } catch (error) {
    console.error("[admin/upload]", error);
    return Response.json({ error: "L'envoi vers le serveur de fichiers a échoué. Réessayez." }, { status: 502 });
  }
}
