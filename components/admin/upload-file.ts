/** Sends one file to Zipline through /admin/api/upload and returns its public URL. Throws a French message on failure. */
export async function uploadFile(file: File): Promise<{ url: string; fileId?: string }> {
  const body = new FormData();
  body.append("file", file);
  const response = await fetch("/admin/api/upload", { method: "POST", body });
  const data = (await response.json().catch(() => ({}))) as { url?: string; fileId?: string; error?: string };
  if (!response.ok || !data.url) throw new Error(data.error ?? "L'envoi a échoué.");
  return { url: data.url, fileId: data.fileId };
}
