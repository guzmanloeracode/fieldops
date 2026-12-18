import sharp from "sharp";
const [src, h, prefix] = [process.argv[2], Number(process.argv[3]), process.argv[4]];
const meta = await sharp(src).metadata();
let i = 0;
for (let top = 0; top < meta.height; top += h, i++) {
  await sharp(src).extract({ left: 0, top, width: meta.width, height: Math.min(h, meta.height - top) }).toFile(`${prefix}-${i}.png`);
}
console.log(i);
