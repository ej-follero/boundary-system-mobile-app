import { supabase } from "./supabase";

const BUCKET = "earnings-proof";

const ALLOWED_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp"]);

function sanitizeExtension(uri: string): string {
  const ext = (uri.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z]/g, "");
  return ALLOWED_EXTENSIONS.has(ext) ? ext : "jpg";
}

export async function uploadEarningsProof(
  driverId: string,
  date: string,
  uri: string
): Promise<string> {
  const ext = sanitizeExtension(uri);
  const safeDate = date.replace(/[^0-9-]/g, "");
  const fileName = `${driverId}/${safeDate}-${Date.now()}.${ext}`;

  const response = await fetch(uri);
  const blob = await response.blob();

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .upload(fileName, blob, {
      contentType: "image/jpeg",
      upsert: true,
    });

  if (error) throw error;

  const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(data.path);
  return urlData.publicUrl;
}
