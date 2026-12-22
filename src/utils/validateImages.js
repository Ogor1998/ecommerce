export const MAX_IMAGE_MB = 5;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

// Returns { valid: File[], errors: string[] }
export function validateImages(files) {
  const valid = [];
  const errors = [];

  for (const file of files) {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      errors.push(`${file.name}: only JPG, PNG or WEBP allowed`);
    } else if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      errors.push(`${file.name}: larger than ${MAX_IMAGE_MB} MB`);
    } else {
      valid.push(file);
    }
  }
  return { valid, errors };
}
