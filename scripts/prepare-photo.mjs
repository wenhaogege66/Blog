// Only the two downscaled WebPs go into the site's public directory.
import { mkdir, open, unlink } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import sharp from "sharp";

const output = fileURLToPath(new URL("../public/life/", import.meta.url));
const sizes = [
  { suffix: "", width: 1440, height: 1800, quality: 86 },
  { suffix: "-small", width: 740, height: 960, quality: 82 },
];

async function preparePhoto(input, id, ...extra) {
  if (!input || !id || extra.length) {
    throw new Error("用法  pnpm photo /path/to/photo.jpg hangzhou-01");
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || id.endsWith("-small") || id.length > 64) {
    throw new Error("照片编号可用小写英文字母、数字和短横线，至多 64 字符。请避开 -small 结尾。");
  }

  const image = sharp(input).rotate();
  // Sharp applies EXIF orientation before resizing. It strips EXIF, GPS,
  // IPTC and XMP unless metadata is explicitly requested by the caller.
  const webps = await Promise.all(sizes.map(async ({suffix,width,height,quality}) => ({
    path: join(output, id + suffix + ".webp"),
    data: await image.clone().resize({width,height,fit:"inside",withoutEnlargement:true})
      .webp({quality,effort:5}).toBuffer(),
  })));

  await mkdir(output, {recursive:true});
  const created = [];
  try {
    for (const file of webps) {
      const handle = await open(file.path, "wx");
      created.push(file.path);
      try {
        await handle.writeFile(file.data);
      } finally {
        await handle.close();
      }
    }
  } catch (error) {
    await Promise.all(created.map(path => unlink(path)));
    if (error.code === "EEXIST") throw new Error("已有同名照片，原文件保持不变。请换一个编号。");
    throw error;
  }
  console.log("已生成以下两个文件");
  for (const path of created) console.log(path);
  console.log('在 src/lib/photos.ts 中添加 shot("' + id + '", "年份", "日常", "标题", "图片描述", "看大图时的配文")');
}

preparePhoto(...process.argv.slice(2)).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
