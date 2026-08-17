/**
 * Production Image Optimization Pipeline for Kanna Pyro Park
 * Target stored image size: ~100 KB
 * Hard maximum stored image size: 150 KB
 * Max Upload accepted for processing: 5 MB
 * Formats: JPG, JPEG, PNG, WEBP
 */

export interface OptimizedImageResult {
  file: File;
  originalSizeKb: number;
  optimizedSizeKb: number;
  dimensions: { width: number; height: number };
  previewUrl: string;
}

export async function optimizeProductImageFile(file: File): Promise<OptimizedImageResult> {
  const validMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (!validMimeTypes.includes(file.type)) {
    throw new Error('Invalid image file format. Only JPG, JPEG, PNG, and WEBP images are supported.');
  }

  // 5 MB maximum original upload limit
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Original file size exceeds the 5MB maximum limit.');
  }

  const originalSizeKb = Math.round(file.size / 1024);

  // If already <= 100 KB and is small enough, return as-is or lightly process
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const originalWidth = img.naturalWidth || img.width;
      const originalHeight = img.naturalHeight || img.height;

      // Target maximum dimension (1200px)
      const MAX_DIMENSION = 1200;
      let width = originalWidth;
      let height = originalHeight;

      if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
        if (width > height) {
          height = Math.round((height * MAX_DIMENSION) / width);
          width = MAX_DIMENSION;
        } else {
          width = Math.round((width * MAX_DIMENSION) / height);
          height = MAX_DIMENSION;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        reject(new Error('Canvas 2D context creation failed.'));
        return;
      }

      // Smooth quality drawing
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, width, height);

      // Compression loop targeting ~100KB, hard max 150KB
      let quality = 0.85;
      const outputMime = file.type === 'image/png' && hasAlpha(ctx, width, height) ? 'image/png' : 'image/webp';

      const attemptCompress = (q: number) => {
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Failed to generate image blob.'));
              return;
            }

            const sizeKb = Math.round(blob.size / 1024);

            // Hard limit 150KB check
            if (sizeKb <= 150 || q <= 0.45) {
              if (sizeKb > 150) {
                reject(
                  new Error(
                    `Image size (${sizeKb} KB) exceeds the hard 150 KB limit even after maximum optimization. Please select a simpler image.`
                  )
                );
                return;
              }

              const fileName = file.name.replace(/\.[^/.]+$/, '') + '.webp';
              const optimizedFile = new File([blob], fileName, { type: outputMime });
              const previewUrl = URL.createObjectURL(blob);

              resolve({
                file: optimizedFile,
                originalSizeKb,
                optimizedSizeKb: sizeKb,
                dimensions: { width, height },
                previewUrl,
              });
            } else {
              // Iteratively decrease quality to reach <= 150 KB target
              attemptCompress(q - 0.1);
            }
          },
          outputMime,
          q
        );
      };

      attemptCompress(quality);
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to load image for processing.'));
    };

    img.src = objectUrl;
  });
}

function hasAlpha(ctx: CanvasRenderingContext2D, width: number, height: number): boolean {
  try {
    const data = ctx.getImageData(0, 0, width, height).data;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 255) return true;
    }
  } catch (e) {}
  return false;
}
