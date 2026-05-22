/**
 * 图标生成脚本
 *
 * 输入：build/icon.png（建议 1024×1024 不透明 PNG）
 * 输出：build/icon.ico（Windows，多分辨率含 256×256 BMP，符合 electron-builder 校验）
 *       build/icon.icns（macOS，多分辨率 ICNS）
 *
 * 使用：
 *   npm i --no-save png2icons   # 临时安装（不污染 dependencies）
 *   node build/gen-icons.cjs
 *   npm uninstall png2icons --no-save
 *
 * 备注：electron-builder 会校验 .ico 必须包含 256×256 BMP 子图，
 *      png-to-ico 等其他工具默认不满足，因此推荐用 png2icons。
 */
const fs = require('node:fs');
const path = require('node:path');

let png2icons;
try {
  png2icons = require('png2icons');
} catch {
  console.error(
    '[gen-icons] 未找到 png2icons。请先执行：\n' +
    '  npm i --no-save png2icons'
  );
  process.exit(1);
}

const SRC = path.join(__dirname, 'icon.png');
if (!fs.existsSync(SRC)) {
  console.error(`[gen-icons] 找不到源图：${SRC}`);
  process.exit(1);
}
const input = fs.readFileSync(SRC);

// Windows ICO：多分辨率，最后一个参数 forcePngsForBmp=true 让 256+ 用 PNG 嵌入，<256 用 BMP
const ico = png2icons.createICO(input, png2icons.BICUBIC, 0, false, true);
if (!ico) throw new Error('生成 icon.ico 失败');
fs.writeFileSync(path.join(__dirname, 'icon.ico'), ico);
console.log(`[gen-icons] icon.ico  ${(ico.length / 1024).toFixed(1)} KB`);

// macOS ICNS：多分辨率
const icns = png2icons.createICNS(input, png2icons.BICUBIC, 0);
if (!icns) throw new Error('生成 icon.icns 失败');
fs.writeFileSync(path.join(__dirname, 'icon.icns'), icns);
console.log(`[gen-icons] icon.icns ${(icns.length / 1024).toFixed(1)} KB`);
