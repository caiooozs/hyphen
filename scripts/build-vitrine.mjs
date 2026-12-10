// Gera os assets da Vitrine a partir dos PNGs originais: public/vitrine/full
// (gratuitos, servidos para download) e assets/vitrine/especial (Edição
// Especial: exemplos pagos, fora de public/ para não ficarem baixáveis).
//
//   npm run vitrine:assets              → previews WebP + dados gerados
//   npm run vitrine:assets -- --optimize → também recomprime os PNGs sem perda
//   npm run vitrine:assets -- --force    → refaz os previews mesmo se já existirem
//
// Saídas:
//   public/vitrine/preview/<id>.webp     → textura do palco e fonte do grid
//   content/vitrine-assets.generated.ts  → tamanho, peso e blur de cada id
import { readdirSync, statSync, mkdirSync, writeFileSync, existsSync, renameSync } from "node:fs";
import { join, basename } from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const FULL_DIR = join(ROOT, "public/vitrine/full");
const PRIVATE_DIR = join(ROOT, "assets/vitrine/especial");
const SOURCE_DIRS = [FULL_DIR, PRIVATE_DIR];
const PREVIEW_DIR = join(ROOT, "public/vitrine/preview");
const OUT_FILE = join(ROOT, "content/vitrine-assets.generated.ts");

const PREVIEW_LONG_SIDE = 1600;
const PREVIEW_QUALITY = 82;
const BLUR_WIDTH = 16;

const args = new Set(process.argv.slice(2));
const optimize = args.has("--optimize");
const force = args.has("--force");

const formatMb = (bytes) => `${(bytes / 1024 / 1024).toFixed(2)} MB`;

async function optimizePng(file) {
  const before = statSync(file).size;
  const image = sharp(file);
  const { isOpaque } = await image.stats();
  // Sem perda: os pixels RGB ficam idênticos. O alfa só sai quando a imagem é toda opaca.
  const pipeline = isOpaque ? sharp(file).removeAlpha() : sharp(file);
  const buffer = await pipeline
    .png({ compressionLevel: 9, adaptiveFiltering: true, palette: false, effort: 10 })
    .toBuffer();
  if (buffer.length >= before) return { before, after: before };
  const tmp = `${file}.tmp`;
  writeFileSync(tmp, buffer);
  renameSync(tmp, file);
  return { before, after: buffer.length };
}

async function main() {
  mkdirSync(PREVIEW_DIR, { recursive: true });
  const files = SOURCE_DIRS.filter((dir) => existsSync(dir))
    .flatMap((dir) =>
      readdirSync(dir)
        .filter((name) => name.endsWith(".png"))
        .map((name) => ({ name, full: join(dir, name) })),
    )
    .sort((a, b) => a.name.localeCompare(b.name));

  if (files.length === 0) throw new Error(`Nenhum PNG em ${SOURCE_DIRS.join(", ")}`);

  let savedBytes = 0;
  const entries = [];

  for (const { name, full } of files) {
    const id = basename(name, ".png");

    if (optimize) {
      const { before, after } = await optimizePng(full);
      savedBytes += before - after;
    }

    const meta = await sharp(full).metadata();
    const width = meta.width;
    const height = meta.height;
    const bytes = statSync(full).size;

    const preview = join(PREVIEW_DIR, `${id}.webp`);
    const stale =
      force || !existsSync(preview) || statSync(preview).mtimeMs < statSync(full).mtimeMs;
    if (stale) {
      await sharp(full)
        .resize({
          width: width >= height ? PREVIEW_LONG_SIDE : undefined,
          height: height > width ? PREVIEW_LONG_SIDE : undefined,
          withoutEnlargement: true,
        })
        .flatten({ background: "#000000" })
        .webp({ quality: PREVIEW_QUALITY, effort: 6 })
        .toFile(preview);
    }
    const previewMeta = await sharp(preview).metadata();

    const blur = await sharp(full)
      .resize({ width: BLUR_WIDTH })
      .flatten({ background: "#000000" })
      .webp({ quality: 40 })
      .toBuffer();

    entries.push({
      id,
      width,
      height,
      bytes,
      previewWidth: previewMeta.width,
      previewHeight: previewMeta.height,
      blurDataURL: `data:image/webp;base64,${blur.toString("base64")}`,
    });
    process.stdout.write(".");
  }

  const body = entries
    .map(
      (e) =>
        `  "${e.id}": { width: ${e.width}, height: ${e.height}, bytes: ${e.bytes}, previewWidth: ${e.previewWidth}, previewHeight: ${e.previewHeight}, blurDataURL: "${e.blurDataURL}" },`,
    )
    .join("\n");

  writeFileSync(
    OUT_FILE,
    `// Arquivo gerado por scripts/build-vitrine.mjs. Não edite à mão: rode \`npm run vitrine:assets\`.
import type { WallpaperAsset } from "@/types";

export const vitrineAssets: Record<string, WallpaperAsset> = {
${body}
};
`,
  );

  console.log(`\n${entries.length} wallpapers processados → ${OUT_FILE}`);
  if (optimize) console.log(`Recompressão sem perda economizou ${formatMb(savedBytes)}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
