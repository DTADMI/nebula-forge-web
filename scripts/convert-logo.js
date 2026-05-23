const sharp = require("sharp");
const path = require("path");
const fs = require("fs");

const PUBLIC_DIR = path.join(__dirname, "..", "public");
const IMAGES_DIR = path.join(PUBLIC_DIR, "images");
const SOURCE = path.join(IMAGES_DIR, "NebulaForge_logo.png");

async function convert() {
  const sourceBuffer = fs.readFileSync(SOURCE);
  const metadata = await sharp(sourceBuffer).metadata();

  console.log(`Source: ${metadata.width}x${metadata.height}, ${(sourceBuffer.length / 1024).toFixed(1)} KB`);

  // WebP version (for Next.js Image optimization base)
  await sharp(sourceBuffer)
    .resize(512, 512, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 90 })
    .toFile(path.join(IMAGES_DIR, "NebulaForge_logo.webp"));
  console.log("Created NebulaForge_logo.webp (512x512)");

  // Favicon: 32x32 PNG
  await sharp(sourceBuffer)
    .resize(32, 32, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(path.join(PUBLIC_DIR, "favicon-32x32.png"));
  console.log("Created favicon-32x32.png");

  // Apple touch icon: 180x180 PNG
  await sharp(sourceBuffer)
    .resize(180, 180, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(path.join(PUBLIC_DIR, "apple-touch-icon.png"));
  console.log("Created apple-touch-icon.png");

  // OG image: 1200x630 PNG
  await sharp({
    create: {
      width: 1200,
      height: 630,
      channels: 4,
      background: { r: 15, g: 23, b: 42, alpha: 1 },
    },
  })
    .composite([
      {
        input: await sharp(sourceBuffer)
          .resize(300, 300, { fit: "inside" })
          .toBuffer(),
        gravity: "center",
      },
    ])
    .png()
    .toFile(path.join(IMAGES_DIR, "og-image.png"));
  console.log("Created og-image.png");

  // Small logo for navbar
  await sharp(sourceBuffer)
    .resize(96, 96, { fit: "inside", withoutEnlargement: true })
    .png()
    .toFile(path.join(IMAGES_DIR, "NebulaForge_logo-sm.png"));
  console.log("Created NebulaForge_logo-sm.png (96x96)");

  console.log("All conversions complete.");
}

convert().catch((err) => {
  console.error("Conversion failed:", err);
  process.exit(1);
});
