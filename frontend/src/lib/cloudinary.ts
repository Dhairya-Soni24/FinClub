const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string | undefined;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET as string | undefined;

export const isCloudinaryConfigured = Boolean(CLOUD_NAME && UPLOAD_PRESET);

/**
 * Uploads an image file to Cloudinary using an unsigned upload preset
 * and returns the secure HTTPS URL. Falls back to a data URL when
 * Cloudinary credentials are not set yet (so local CMS testing works).
 */
export async function uploadImageToCloudinary(file: File): Promise<string> {
  if (isCloudinaryConfigured) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", UPLOAD_PRESET!);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
      method: "POST",
      body: formData,
    });
    if (!res.ok) {
      throw new Error("Cloudinary upload failed. Check your cloud name and upload preset.");
    }
    const data = await res.json();
    return data.secure_url as string;
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });
}
