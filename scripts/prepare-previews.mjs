// Derived images are checked in, so deployment never needs the source art.
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const asset = relative => fileURLToPath(new URL("../public/" + relative, import.meta.url));

async function makePreviews(folder, inputs, width, quality) {
  await mkdir(asset(folder + "/thumb"), { recursive:true });
  for (const [name, input] of Object.entries(inputs)) {
    await sharp(asset(input))
      .resize({width, withoutEnlargement:true})
      .webp({quality, effort:5})
      .toFile(asset(folder + "/thumb/" + name + ".webp"));
  }
}

const paths = (folder, names) => Object.fromEntries(names.map(name => [name, folder + "/" + name + ".webp"]));
for (const id of ["lucy", "miles", "eren", "siblings"]) {
  await sharp(asset("visuals/" + id + ".webp"))
    .resize({width:340, withoutEnlargement:true})
    .webp({quality:82, effort:5})
    .toFile(asset("visuals/" + id + "-tile.webp"));
}
await makePreviews("medeo", {
  ...paths("medeo", ["home","idea","agent","edit","export"]),
  early: "app.avif",
}, 210, 80);
