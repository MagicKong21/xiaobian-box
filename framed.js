// 带框截图：设备框分「官网版」（官网产品图抠出）和「重绘版」（矢量绘制）。
// 重绘版 MacBook 的尺寸单位是「1 倍设计像素」，坐标原点在底座左缘、屏幕上盖顶部。
const FRAMED_PIXEL_RATIO = 2;
const framedMacGeometry = {
  width: 1343,
  height: 820,
  screen: { top: 18 / 820, left: 122 / 1343, width: 1099 / 1343, height: 710 / 820 },
};
function framedOfficialDevice(label, kind, os, file, width, height, [x, y, screenWidth, screenHeight], radius = 8) {
  return {
    label: `${label}（官网版）`,
    kind,
    os,
    official: true,
    frame: `./assets/official-frames/${file}.webp?v=10`,
    width,
    height,
    screen: { left: x / width, top: y / height, width: screenWidth / width, height: screenHeight / height },
    aperture: { radius },
  };
}
// 以下为重绘版。aperture 是屏幕开孔：radius 为屏幕圆角，hole 为挖孔 / 灵动岛 [x, y, 宽, 高, 圆角]，
// 坐标以屏幕左上角为原点，单位与设备的 width / height 相同。
const framedDevices = {
  macbookSilver: {
    label: "MacBook Pro 银色",
    kind: "laptop",
    os: "macos",
    finish: "silver",
    ...framedMacGeometry,
  },
  macbookBlack: {
    label: "MacBook Pro 深空黑",
    kind: "laptop",
    os: "macos",
    finish: "black",
    ...framedMacGeometry,
  },
  surface: {
    label: "Surface Laptop 13.8 英寸",
    kind: "laptop",
    os: "windows",
    frame: "./assets/device-frames/surface-laptop-14.svg",
    width: 931.95,
    height: 581.78,
    screen: { top: 0.03245213, left: 0.08590590, width: 0.82819894, height: 0.88445804 },
    aperture: { radius: 15.1 },
  },
  iphone: {
    label: "iPhone 18 Pro",
    kind: "phone",
    frame: "./assets/device-frames/iphone-18-pro.svg",
    width: 719,
    height: 1500,
    screen: { top: 0.0176, left: 0.03671766, width: 0.92586926, height: 0.96486667 },
    aperture: { radius: 84, hole: [254.5, 23.15, 156.6, 60.7, 30.35] },
  },
  galaxy: {
    label: "Samsung Galaxy S25 Ultra",
    kind: "phone",
    frame: "./assets/device-frames/galaxy-s25-ultra.svg",
    width: 776,
    height: 1628,
    screen: { top: 0.01423034, left: 0.02963918, width: 0.94072036, height: 0.97153870 },
    aperture: { radius: 31, hole: [352, 13, 26, 26, 13] },
  },
  // 官网版：边框图的屏幕位置是透明孔，屏幕内容垫在下面。screenRect 单位是边框图像素。
  // 末尾的圆角只用来裁垫底内容，须比屏幕孔的圆角小；MacBook 屏幕下方两角是直角，所以是 0。
  officialMacbookSilver: framedOfficialDevice("MacBook Pro 16 英寸 银色", "laptop", "macos", "macbook-pro-silver", 2816, 1720, [253.5, 34.4, 2309, 1492.6], [16, 16, 0, 0]),
  officialMacbookBlack: framedOfficialDevice("MacBook Pro 14 英寸 深空黑", "laptop", "macos", "macbook-pro-black", 2530, 1529, [260.5, 39.2, 2009, 1304.8], [12, 12, 0, 0]),
  officialSurfacePlatinum: framedOfficialDevice("Surface Laptop 亮铂金", "laptop", "windows", "surface-laptop-platinum", 1252, 1075, [112, 28, 1028, 685.3]),
  officialSurfaceBlack: framedOfficialDevice("Surface Laptop 典雅黑", "laptop", "windows", "surface-laptop-black", 1564, 1344, [138, 34.5, 1288, 859.5]),
  officialIphone: framedOfficialDevice("iPhone 18 Pro", "phone", "", "iphone-18-pro-black", 858, 1756, [39.2, 30.8, 780.3, 1694.9], 90),
  officialGalaxy: framedOfficialDevice("Samsung Galaxy S26 Ultra", "phone", "", "galaxy-s26-ultra", 845, 1764, [26.5, 26.5, 787, 1707.5], 50),
};
const framedFinishes = {
  silver: {
    edge: ["#d5d7da", "#8b8e93", "#75787d"],
    deck: [[0, "#f1f2f3"], [.05, "#d3d4d6"], [.45, "#c3c4c7"], [.72, "#aeb0b3"], [.9, "#8d8f93"], [1, "#5f6165"]],
    cheek: "rgba(52, 55, 62, .55)",
    shine: "rgba(255, 255, 255, .75)",
    recess: ["#8f9195", "#eeeff0", "#fafafa"],
  },
  black: {
    edge: ["#77787c", "#3c3d40", "#2b2c2e"],
    deck: [[0, "#77787b"], [.05, "#4b4c4f"], [.45, "#3f4042"], [.72, "#333436"], [.9, "#232425"], [1, "#101011"]],
    cheek: "rgba(0, 0, 0, .55)",
    shine: "rgba(255, 255, 255, .22)",
    recess: ["#1c1d1e", "#58595c", "#67686b"],
  },
};
// null 表示分隔线；running 表示图标下方有运行指示点。
const framedDockItems = [
  { icon: "finder", running: true },
  { icon: "apps" },
  { icon: "safari", running: true },
  { icon: "messages" },
  { icon: "mail" },
  { icon: "maps" },
  { icon: "photos" },
  { icon: "reminders" },
  { icon: "notes" },
  { icon: "music" },
  { icon: "settings" },
  null,
  { icon: "downloads" },
  { icon: "trash" },
];
const framedWallpapers = {
  macosBlue: "./assets/wallpapers/blue-flow.jpg",
  macos27: "./assets/wallpapers/macos-27-golden-gate.jpg",
  macos26: "./assets/wallpapers/macos-26-tahoe.jpg",
  macos15: "./assets/wallpapers/macos-15-sequoia.webp",
  windows11: "./assets/wallpapers/windows-11.jpg",
  // Windows 10 正式版自带的 img0.jpg 完整构图；windows-10.jpg 是裁过的宽条图，铺到屏幕上会显得放大。
  windows10: "./assets/wallpapers/windows-10-full.jpg",
  windowsxp: "./assets/wallpapers/windows-xp.jpg",
};
const FRAMED_APPLE_PATH = "M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701";
const FRAMED_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Microsoft YaHei", sans-serif';
// 旧版本只记忆软件名，存在这个键里；新版本首次打开时并入全部设置。
const FRAMED_APP_NAME_KEY = "xiaobian-box-framed-app-name";
const FRAMED_SETTING_IDS = [
  "framedTrim", "framedDevice", "framedFit", "framedShadow", "framedWindowScale", "framedWindowRadius",
  "framedWindowShadow", "framedAppName", "framedSystem", "framedBackdrop", "framedBackdropColor",
];
function createFramedContent() {
  return { shot: null, shotFile: null, shotName: "", shotUrl: "", shotCrops: null };
}
const framedState = {
  // 当前画布的截图；其余字段由所有画布共用。
  content: createFramedContent(),
  wallpaper: null,
  customWallpaper: null,
  // 截图在画布上的位置（画布像素），以及它是否被点选。
  shotBounds: null,
  selected: false,
  renderToken: 0,
  renderFrame: 0,
  wallpaperToken: 0,
  assetCache: new Map(),
  wallpaperCache: new Map(),
  dockIcons: null,
};

const framedLoadImage = source => new Promise((resolve, reject) => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = reject;
  image.src = source;
});

function framedCreateCanvas(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  return { canvas, ctx };
}

async function framedWallpaper(key) {
  if (key === "custom") return framedState.customWallpaper;
  return framedLoadImage(framedWallpapers[key]);
}

function framedDrawImage(ctx, image, x, y, width, height, fit) {
  const imageWidth = image.naturalWidth || image.width;
  const imageHeight = image.naturalHeight || image.height;
  const scale = fit === "cover"
    ? Math.max(width / imageWidth, height / imageHeight)
    : Math.min(width / imageWidth, height / imageHeight);
  const drawWidth = imageWidth * scale;
  const drawHeight = imageHeight * scale;
  ctx.drawImage(
    image,
    x + (width - drawWidth) / 2,
    y + (height - drawHeight) / 2,
    drawWidth,
    drawHeight
  );
}

function framedRoundRect(ctx, x, y, width, height, radius) {
  // 电池、开关这类两端是半圆的小零件保持正圆，其余圆角统一用连续曲线。
  const isPill = !Array.isArray(radius) && radius > 0 && radius * 2 >= Math.min(width, height) - .01;
  ctx.beginPath();
  if (isPill) ctx.roundRect(x, y, width, height, radius);
  else appendContinuousRoundedRect(ctx, x, y, width, height, radius);
}

function framedGradient(ctx, x0, y0, x1, y1, stops) {
  const gradient = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([offset, color]) => gradient.addColorStop(offset, color));
  return gradient;
}

// ---------- 截图预处理 ----------

// 返回两种裁切范围：full 只去掉四周透明区域（macOS 窗口截图自带的阴影），
// clean 会再去掉截图时不小心带进来的细窄杂边。
function framedMeasureShot(image) {
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  const full = { x: 0, y: 0, width, height };
  const { canvas, ctx } = framedCreateCanvas(width, height);
  ctx.drawImage(image, 0, 0);
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;

  let left = width;
  let top = height;
  let right = -1;
  let bottom = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] < 250) continue;
      if (x < left) left = x;
      if (x > right) right = x;
      if (y < top) top = y;
      bottom = y;
    }
  }
  if (right > left && bottom > top) {
    Object.assign(full, { x: left, y: top, width: right - left + 1, height: bottom - top + 1 });
  }

  // 靠近边缘的几个像素里，如果存在一条几乎贯穿整边的明显分界线，就裁到分界线内侧。
  const trimSide = (length, depth, offsetAt) => {
    const limit = Math.min(12, Math.max(3, Math.round(depth * .01)));
    const start = Math.floor(length * .06);
    const end = Math.ceil(length * .94);
    let trim = 0;
    for (let inset = 0; inset < limit && inset + 2 < depth; inset += 1) {
      let hits = 0;
      for (let i = start; i < end; i += 1) {
        const a = offsetAt(i, inset);
        const b = offsetAt(i, inset + 2);
        const difference = Math.abs(data[a] - data[b])
          + Math.abs(data[a + 1] - data[b + 1])
          + Math.abs(data[a + 2] - data[b + 2]);
        if (difference > 90) hits += 1;
      }
      if (hits > (end - start) * .85) trim = inset + 2;
    }
    return trim;
  };
  const at = (x, y) => (y * width + x) * 4;
  const lastX = full.x + full.width - 1;
  const lastY = full.y + full.height - 1;
  const trimLeft = trimSide(full.height, full.width, (i, inset) => at(full.x + inset, full.y + i));
  const trimRight = trimSide(full.height, full.width, (i, inset) => at(lastX - inset, full.y + i));
  const trimTop = trimSide(full.width, full.height, (i, inset) => at(full.x + i, full.y + inset));
  const trimBottom = trimSide(full.width, full.height, (i, inset) => at(full.x + i, lastY - inset));
  return {
    full,
    clean: {
      x: full.x + trimLeft,
      y: full.y + trimTop,
      width: Math.max(1, full.width - trimLeft - trimRight),
      height: Math.max(1, full.height - trimTop - trimBottom),
    },
  };
}

// ---------- 桌面界面 ----------

function framedDrawMenubar(ctx, width, unit, appName) {
  const height = 25 * unit;
  // 按壁纸顶部的明暗决定文字用白色还是黑色，与 macOS 行为一致。
  const sample = framedCreateCanvas(1, 1);
  sample.ctx.drawImage(ctx.canvas, 0, 0, ctx.canvas.width, height, 0, 0, 1, 1);
  const [r, g, b] = sample.ctx.getImageData(0, 0, 1, 1).data;
  const isLight = (r * .299 + g * .587 + b * .114) > 178;
  const ink = isLight ? "rgba(0, 0, 0, .86)" : "#fff";

  ctx.save();
  ctx.fillStyle = isLight ? "rgba(255, 255, 255, .2)" : "rgba(0, 0, 0, .16)";
  ctx.fillRect(0, 0, width, height);
  ctx.scale(unit, unit);
  const middle = 12.5;
  const logicalWidth = width / unit;
  ctx.fillStyle = ink;
  ctx.strokeStyle = ink;
  ctx.textBaseline = "middle";

  ctx.save();
  ctx.translate(9, middle - 5.6);
  ctx.scale(.44, .44);
  ctx.fill(new Path2D(FRAMED_APPLE_PATH));
  ctx.restore();

  // 刘海左侧放不下的菜单项直接不画，避免钻到刘海底下。
  const menuLimit = logicalWidth / 2 - 70;
  let x = 30;
  [appName, "文件", "编辑", "显示", "窗口", "帮助"].forEach((label, index) => {
    ctx.font = `${index ? 500 : 700} 9px ${FRAMED_FONT}`;
    const labelWidth = ctx.measureText(label).width;
    if (x + labelWidth > menuLimit) return;
    ctx.fillText(label, x, middle + .3);
    x += labelWidth + 13;
  });

  ctx.font = `500 9px ${FRAMED_FONT}`;
  ctx.textAlign = "right";
  const clock = "6月5日 周一  9:41";
  ctx.fillText(clock, logicalWidth - 14, middle + .3);
  let iconX = logicalWidth - 14 - ctx.measureText(clock).width - 18;

  // 控制中心
  ctx.lineWidth = .9;
  framedRoundRect(ctx, iconX - 4.2, middle - 4.1, 8.4, 3.6, 1.8);
  ctx.fill();
  framedRoundRect(ctx, iconX - 3.8, middle + .9, 7.6, 3, 1.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(iconX - 2.2, middle + 2.4, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.fillStyle = isLight ? "#fff" : "#1c3a78";
  ctx.beginPath();
  ctx.arc(iconX + 2.4, middle - 2.3, 1.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // 搜索
  iconX -= 22;
  ctx.lineWidth = 1.15;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(iconX - .8, middle - .8, 3, 0, Math.PI * 2);
  ctx.moveTo(iconX + 1.5, middle + 1.5);
  ctx.lineTo(iconX + 3.8, middle + 3.8);
  ctx.stroke();
  // Wi-Fi
  iconX -= 22;
  ctx.lineCap = "butt";
  ctx.lineWidth = 1.35;
  [7.4, 4.9].forEach(radius => {
    ctx.beginPath();
    ctx.arc(iconX, middle + 3.6, radius, Math.PI * 1.25, Math.PI * 1.75);
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.moveTo(iconX, middle + 3.8);
  ctx.arc(iconX, middle + 3.8, 2.9, Math.PI * 1.25, Math.PI * 1.75);
  ctx.closePath();
  ctx.fill();
  // 电池
  iconX -= 24;
  ctx.lineWidth = .8;
  framedRoundRect(ctx, iconX - 7, middle - 3.6, 13.4, 7.2, 2.2);
  ctx.stroke();
  framedRoundRect(ctx, iconX - 5.7, middle - 2.3, 10.8, 4.6, 1.2);
  ctx.fill();
  framedRoundRect(ctx, iconX + 7.1, middle - 1.2, 1.1, 2.4, .5);
  ctx.fill();
  ctx.restore();
}

function framedDrawDock(ctx, width, height, unit, icons) {
  const pitch = 33 * unit;
  const separator = 13 * unit;
  const padding = 5 * unit;
  const dockHeight = 41 * unit;
  const dockWidth = padding * 2 + framedDockItems.reduce((sum, item) => sum + (item ? pitch : separator), 0);
  const x = (width - dockWidth) / 2;
  const y = height - dockHeight - 3 * unit;
  const radius = 11 * unit;

  // 毛玻璃：把 Dock 背后的画面缩到很小再放大，各浏览器表现一致，不依赖 ctx.filter。
  const blurStep = 14 * unit;
  const small = framedCreateCanvas(dockWidth / blurStep, dockHeight / blurStep);
  small.ctx.drawImage(ctx.canvas, x, y, dockWidth, dockHeight, 0, 0, small.canvas.width, small.canvas.height);
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, .22)";
  ctx.shadowBlur = 10 * unit;
  ctx.fillStyle = "#456";
  framedRoundRect(ctx, x, y, dockWidth, dockHeight, radius);
  ctx.fill();
  ctx.restore();
  ctx.save();
  framedRoundRect(ctx, x, y, dockWidth, dockHeight, radius);
  ctx.clip();
  ctx.drawImage(small.canvas, x, y, dockWidth, dockHeight);
  ctx.fillStyle = "rgba(255, 255, 255, .3)";
  ctx.fillRect(x, y, dockWidth, dockHeight);
  ctx.restore();
  ctx.save();
  ctx.lineWidth = .7 * unit;
  ctx.strokeStyle = "rgba(255, 255, 255, .34)";
  framedRoundRect(ctx, x, y, dockWidth, dockHeight, radius);
  ctx.stroke();

  let itemX = x + padding;
  const iconSize = 32 * unit;
  framedDockItems.forEach(item => {
    if (!item) {
      ctx.fillStyle = "rgba(255, 255, 255, .38)";
      ctx.fillRect(itemX + separator / 2 - .4 * unit, y + 8 * unit, .8 * unit, dockHeight - 16 * unit);
      itemX += separator;
      return;
    }
    const icon = icons?.[item.icon];
    if (icon) ctx.drawImage(icon, itemX + (pitch - iconSize) / 2, y + (dockHeight - iconSize) / 2 - .5 * unit, iconSize, iconSize);
    if (item.running) {
      ctx.fillStyle = "rgba(0, 0, 0, .75)";
      ctx.beginPath();
      ctx.arc(itemX + pitch / 2, y + dockHeight - 2.6 * unit, 1.1 * unit, 0, Math.PI * 2);
      ctx.fill();
    }
    itemX += pitch;
  });
  ctx.restore();
}

// XP 任务栏实际高 30 像素，按 1080×720 左右的桌面比例换算。
function framedTaskbarHeight(height, system) {
  return height * (system === "windowsxp" ? 30 / 720 : .068);
}

// Windows XP 默认的蓝色 Luna 主题，按 30 高的坐标绘制。
function framedDrawXpTaskbar(ctx, width, height) {
  const taskHeight = framedTaskbarHeight(height, "windowsxp");
  const unit = taskHeight / 30;
  const logicalWidth = width / unit;
  const font = 'Tahoma, "Segoe UI", sans-serif';
  ctx.save();
  ctx.translate(0, height - taskHeight);
  ctx.scale(unit, unit);

  ctx.fillStyle = framedGradient(ctx, 0, 0, 0, 30, [
    [0, "#1f2f86"], [.03, "#3165c4"], [.06, "#3682e5"], [.1, "#4490e6"], [.12, "#3883e5"], [.15, "#2b71e0"],
    [.18, "#2663da"], [.23, "#2258d5"], [.38, "#2157d6"], [.54, "#245ddb"], [.86, "#2562df"], [.92, "#2158d4"],
    [.95, "#1d4ec0"], [1, "#1941a5"],
  ]);
  ctx.fillRect(0, 0, logicalWidth, 30);

  // 开始按钮：左侧贴边，右侧是鼓出去的弧线
  const start = new Path2D("M0 0H88C95 1 98 8 98 15C98 23 95 29 88 30H0Z");
  ctx.save();
  ctx.shadowColor = "rgba(5, 20, 80, .75)";
  ctx.shadowBlur = 4 * unit;
  ctx.shadowOffsetX = 1.5 * unit;
  ctx.fillStyle = "#3b963b";
  ctx.fill(start);
  ctx.restore();
  ctx.save();
  ctx.clip(start);
  ctx.fillStyle = framedGradient(ctx, 0, 0, 0, 30, [
    [0, "#2c6e2c"], [.05, "#61a961"], [.11, "#8fd08d"], [.17, "#62b25f"], [.28, "#41993f"], [.5, "#388f37"],
    [.75, "#3c9a3b"], [.88, "#44a543"], [.95, "#358535"], [1, "#205c20"],
  ]);
  ctx.fillRect(0, 0, 98, 30);
  ctx.fillStyle = framedGradient(ctx, 78, 0, 98, 0, [[0, "rgba(16, 66, 16, 0)"], [.7, "rgba(16, 66, 16, .18)"], [1, "rgba(16, 66, 16, .7)"]]);
  ctx.fillRect(78, 0, 20, 30);
  ctx.restore();

  // 四色旗：四块带波浪边的色块，整体略微倾斜
  ctx.save();
  ctx.translate(9.5, 5.6);
  ctx.transform(1, 0, -.12, 1, 2.2, 0);
  ctx.shadowColor = "rgba(0, 0, 0, .5)";
  ctx.shadowBlur = 1.6 * unit;
  ctx.shadowOffsetX = .8 * unit;
  ctx.shadowOffsetY = .8 * unit;
  [
    ["M0 2.1C2.8 .3 5.6 .3 8.5 1.9V9C5.6 7.4 2.8 7.4 0 9.2Z", "#ff9a6b", "#e5401c"],
    ["M9.7 2.5C12.6 4.1 15.4 4.1 18.2 2.3V9.4C15.4 11.2 12.6 11.2 9.7 9.6Z", "#b5e07a", "#5da321"],
    ["M0 10.5C2.8 8.7 5.6 8.7 8.5 10.3V17.4C5.6 15.8 2.8 15.8 0 17.6Z", "#9dc4ff", "#2f6fdd"],
    ["M9.7 10.9C12.6 12.5 15.4 12.5 18.2 10.7V17.8C15.4 19.6 12.6 19.6 9.7 18Z", "#ffe58a", "#f5b50f"],
  ].forEach(([path, light, dark]) => {
    ctx.fillStyle = framedGradient(ctx, 0, 0, 18, 19, [[0, light], [1, dark]]);
    ctx.fill(new Path2D(path));
  });
  ctx.restore();

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, .6)";
  ctx.shadowBlur = 1.5 * unit;
  ctx.shadowOffsetX = unit;
  ctx.shadowOffsetY = unit;
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "alphabetic";
  ctx.font = `italic 700 18px "Franklin Gothic Medium", "Trebuchet MS", ${font}`;
  ctx.fillText("start", 36, 20.6);
  ctx.restore();

  // 右侧通知区域
  const trayWidth = 104;
  const trayX = logicalWidth - trayWidth;
  ctx.fillStyle = framedGradient(ctx, 0, 0, 0, 30, [
    [0, "#0c59b9"], [.06, "#139ee9"], [.1, "#18b5f2"], [.14, "#139beb"], [.19, "#1290e8"], [.63, "#0d8dea"],
    [.81, "#0d9ff1"], [.91, "#119be9"], [.94, "#1392e2"], [.97, "#137ed7"], [1, "#095bc9"],
  ]);
  ctx.fillRect(trayX, 0, trayWidth, 30);
  ctx.fillStyle = "#1042af";
  ctx.fillRect(trayX - 1, 0, 1, 30);
  ctx.fillStyle = "rgba(90, 210, 255, .75)";
  ctx.fillRect(trayX, 1, 1, 28);

  // 展开隐藏图标的圆形箭头，压在分界线上
  ctx.fillStyle = framedGradient(ctx, trayX - 8, 7, trayX + 8, 23, [[0, "#6fb6ff"], [.5, "#2b7be6"], [1, "#0f4fc0"]]);
  ctx.beginPath();
  ctx.arc(trayX, 15, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, .55)";
  ctx.lineWidth = .8;
  ctx.stroke();
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 1.8;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke(new Path2D(`M${trayX + 1.6} 11.4L${trayX - 2} 15L${trayX + 1.6} 18.6`));

  // 网络（两台小显示器）
  [[trayX + 16, 8], [trayX + 21, 12.5]].forEach(([x, y]) => {
    ctx.fillStyle = "#e9edf2";
    ctx.fillRect(x, y, 10, 7.6);
    ctx.fillStyle = "#123a8c";
    ctx.fillRect(x + 1.2, y + 1.2, 7.6, 5);
    ctx.fillStyle = "#c3cad4";
    ctx.fillRect(x + 2.5, y + 7.6, 5, 1.4);
  });
  // 音量
  ctx.fillStyle = "#e9edf2";
  ctx.fill(new Path2D(`M${trayX + 37} 12.6h3.2l4.3-4v12.8l-4.3-4h-3.2z`));
  ctx.strokeStyle = "#e9edf2";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(trayX + 44.5, 15, 3.4, -.9, .9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(trayX + 44.5, 15, 6, -.9, .9);
  ctx.stroke();

  ctx.fillStyle = "#fff";
  ctx.font = `400 11px ${font}`;
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillText("9:41 AM", logicalWidth - 8, 15.5);
  ctx.restore();
}

function framedDrawTaskbar(ctx, width, height, system) {
  if (system === "windowsxp") {
    framedDrawXpTaskbar(ctx, width, height);
    return;
  }
  const taskHeight = framedTaskbarHeight(height, system);
  const taskY = height - taskHeight;
  ctx.save();
  // 任务栏内部按 48 高的坐标绘制，与 Windows 实际尺寸对应。
  const is11 = system === "windows11";
  const unit = taskHeight / 48;
  const logicalWidth = width / unit;
  ctx.translate(0, taskY);
  ctx.scale(unit, unit);
  ctx.fillStyle = is11 ? "rgba(238, 243, 250, .88)" : "rgba(16, 18, 24, .9)";
  ctx.fillRect(0, 0, logicalWidth, 48);
  const ink = is11 ? "#1b1b1b" : "#fff";
  let x = is11 ? logicalWidth / 2 - 66 : 24;
  // 开始
  ctx.fillStyle = is11 ? "#0a6fd6" : "#fff";
  [[-10, 14], [.8, 14], [-10, 24.8], [.8, 24.8]].forEach(([dx, y]) => ctx.fillRect(x + dx, y, 9.4, 9.4));
  // 搜索
  x += 44;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(x - 1.5, 22.5, 7, 0, Math.PI * 2);
  ctx.moveTo(x + 3.8, 27.8);
  ctx.lineTo(x + 9, 33);
  ctx.stroke();
  // 任务视图
  x += 44;
  ctx.fillStyle = is11 ? "#8b939e" : "rgba(255, 255, 255, .55)";
  framedRoundRect(ctx, x - 4, 14, 14, 14, 2);
  ctx.fill();
  ctx.fillStyle = is11 ? "#30343a" : "#fff";
  framedRoundRect(ctx, x - 10, 20, 14, 14, 2);
  ctx.fill();
  // 文件资源管理器
  x += 44;
  ctx.fillStyle = "#e3a21a";
  framedRoundRect(ctx, x - 12, 13, 12, 8, 2);
  ctx.fill();
  ctx.fillStyle = framedGradient(ctx, 0, 16, 0, 35, [[0, "#ffe08a"], [1, "#f7bd3a"]]);
  framedRoundRect(ctx, x - 12, 16, 24, 19, 2.5);
  ctx.fill();
  ctx.fillStyle = "#2f8de4";
  framedRoundRect(ctx, x - 6, 28, 12, 7, [2, 2, 0, 0]);
  ctx.fill();
  // 时间
  ctx.fillStyle = ink;
  ctx.font = '400 12px "Segoe UI", -apple-system, BlinkMacSystemFont, "Microsoft YaHei", sans-serif';
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillText("9:41", logicalWidth - 16, 16);
  ctx.fillText("2026/6/5", logicalWidth - 16, 33);
  ctx.restore();
}

// ---------- 屏幕内容 ----------

function framedDrawScreenshotWindow(ctx, shot, crop, x, y, width, height, radius, unit, hasShadow) {
  // 先把圆角窗口单独画好，再按需整体投影，这样带透明圆角的截图也不会露出白底。
  const layer = framedCreateCanvas(width, height);
  framedRoundRect(layer.ctx, 0, 0, layer.canvas.width, layer.canvas.height, radius);
  layer.ctx.clip();
  layer.ctx.drawImage(shot, crop.x, crop.y, crop.width, crop.height, 0, 0, layer.canvas.width, layer.canvas.height);

  const left = Math.round(x);
  const top = Math.round(y);
  if (!hasShadow) {
    ctx.drawImage(layer.canvas, left, top);
    return;
  }
  ctx.save();
  ctx.shadowColor = "rgba(0, 6, 30, .42)";
  ctx.shadowBlur = 34 * unit;
  ctx.shadowOffsetY = 12 * unit;
  ctx.drawImage(layer.canvas, left, top);
  ctx.shadowColor = "rgba(0, 0, 0, .3)";
  ctx.shadowBlur = 2 * unit;
  ctx.shadowOffsetY = 0;
  ctx.drawImage(layer.canvas, left, top);
  ctx.restore();
}

// 两个绘制函数都返回截图在屏幕里的可见范围，供点选和右键菜单判断位置。
function framedDrawLaptopScreen(ctx, width, height, options) {
  const { shot, crop, wallpaper, fit, system } = options;
  if (fit === "cover") {
    // 铺满屏幕时，截图本身就是整个桌面，不再叠加菜单栏和 Dock。
    const scale = Math.max(width / crop.width, height / crop.height);
    const sourceWidth = width / scale;
    const sourceHeight = height / scale;
    ctx.drawImage(
      shot,
      crop.x + (crop.width - sourceWidth) / 2,
      crop.y + (crop.height - sourceHeight) / 2,
      sourceWidth,
      sourceHeight,
      0, 0, width, height
    );
    return { x: 0, y: 0, width, height };
  }

  const unit = width / 1099;
  if (wallpaper) framedDrawImage(ctx, wallpaper, 0, 0, width, height, "cover");
  else {
    ctx.fillStyle = "#16357f";
    ctx.fillRect(0, 0, width, height);
  }
  const isWindows = system.startsWith("windows");
  const areaTop = isWindows ? 14 * unit : 35 * unit;
  const areaBottom = height - (isWindows ? framedTaskbarHeight(height, system) + 14 * unit : 54 * unit);
  const scale = Math.min(width * options.windowScale / crop.width, (areaBottom - areaTop) / crop.height);
  const windowWidth = crop.width * scale;
  const windowHeight = crop.height * scale;
  // 默认在整块屏幕居中；窗口太高时才让位给菜单栏和 Dock。
  const windowY = Math.min(Math.max((height - windowHeight) / 2, areaTop), areaBottom - windowHeight);

  if (isWindows) framedDrawTaskbar(ctx, width, height, system);
  else {
    framedDrawMenubar(ctx, width, unit, options.appName);
    framedDrawDock(ctx, width, height, unit, options.dockIcons);
  }
  framedDrawScreenshotWindow(
    ctx, shot, crop,
    (width - windowWidth) / 2, windowY, windowWidth, windowHeight,
    options.windowRadius * unit, unit, options.windowShadow
  );
  return { x: (width - windowWidth) / 2, y: windowY, width: windowWidth, height: windowHeight };
}

function framedDrawPhoneScreen(ctx, width, height, { shot, crop, wallpaper, fit }) {
  if (wallpaper) framedDrawImage(ctx, wallpaper, 0, 0, width, height, "cover");
  const scale = Math[fit === "cover" ? "max" : "min"](width / crop.width, height / crop.height);
  const drawWidth = crop.width * scale;
  const drawHeight = crop.height * scale;
  ctx.drawImage(
    shot, crop.x, crop.y, crop.width, crop.height,
    (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight
  );
  const visibleWidth = Math.min(width, drawWidth);
  const visibleHeight = Math.min(height, drawHeight);
  return {
    x: (width - visibleWidth) / 2, y: (height - visibleHeight) / 2, width: visibleWidth, height: visibleHeight,
  };
}

// ---------- MacBook 机身 ----------

function framedDrawMacbook(ctx, screenCanvas, finishName) {
  const finish = framedFinishes[finishName];
  const lid = { x: 105, y: 0, width: 1133, height: 768 };
  const screen = { x: 122, y: 18, width: 1099, height: 710 };

  // 上盖金属边
  ctx.fillStyle = framedGradient(ctx, 0, 0, 0, lid.height, [[0, finish.edge[0]], [.04, finish.edge[1]], [1, finish.edge[2]]]);
  framedRoundRect(ctx, lid.x, lid.y, lid.width, lid.height, [30, 30, 5, 5]);
  ctx.fill();
  ctx.fillStyle = "#2a2b2d";
  framedRoundRect(ctx, lid.x + 2.2, lid.y + 2.2, lid.width - 4.4, lid.height - 2.2, [28, 28, 4, 4]);
  ctx.fill();
  ctx.fillStyle = "#040405";
  framedRoundRect(ctx, lid.x + 3.4, lid.y + 3.4, lid.width - 6.8, lid.height - 3.4, [27, 27, 3, 3]);
  ctx.fill();

  // 屏幕下方的转轴区域
  ctx.fillStyle = framedGradient(ctx, 0, 740, 0, 768, [[0, "#2b2b2d"], [.06, "#19191a"], [.7, "#1d1d1f"], [1, "#0c0c0d"]]);
  ctx.fillRect(lid.x + 3.4, 740, lid.width - 6.8, 28);

  // 屏幕：只有上方两个角是圆角
  ctx.save();
  framedRoundRect(ctx, screen.x, screen.y, screen.width, screen.height, [13, 13, 0, 0]);
  ctx.clip();
  ctx.drawImage(screenCanvas, screen.x, screen.y, screen.width, screen.height);
  ctx.restore();

  // 刘海与摄像头
  ctx.fillStyle = "#040405";
  framedRoundRect(ctx, 613, screen.y - 1, 117, 21, [0, 0, 6, 6]);
  ctx.fill();
  const lens = ctx.createRadialGradient(671, 21.5, .2, 671.5, 22, 3.2);
  lens.addColorStop(0, "#3d5673");
  lens.addColorStop(.5, "#141d2b");
  lens.addColorStop(1, "#0b0c10");
  ctx.fillStyle = lens;
  ctx.beginPath();
  ctx.arc(671.5, 22, 3, 0, Math.PI * 2);
  ctx.fill();

  // 脚垫
  [68, 1202].forEach(x => {
    ctx.fillStyle = framedGradient(ctx, x, 0, x + 73, 0, [[0, "#2a2a2c"], [.15, "#77787b"], [.5, "#3a3a3c"], [.85, "#77787b"], [1, "#2a2a2c"]]);
    framedRoundRect(ctx, x, 808, 73, 11.5, [0, 0, 6, 6]);
    ctx.fill();
    ctx.fillStyle = "rgba(0, 0, 0, .5)";
    ctx.fillRect(x, 812, 73, 2.4);
  });

  // 底座
  const deck = new Path2D("M1.5 767H1341.5Q1343 767 1343 768.5V781C1343 803 1331 813.5 1306 813.5H37C12 813.5 0 803 0 781V768.5Q0 767 1.5 767Z");
  ctx.fillStyle = framedGradient(ctx, 0, 767, 0, 813.5, finish.deck);
  ctx.fill(deck);
  ctx.save();
  ctx.clip(deck);
  const clear = "rgba(255, 255, 255, 0)";
  const cheekClear = finish.cheek.replace(/[\d.]+\)$/, "0)");
  // 两端的金属明暗：外缘暗、内侧一道高光，左右对称
  ctx.fillStyle = framedGradient(ctx, 0, 0, 1343, 0, [
    [0, finish.cheek], [.012, cheekClear], [.988, cheekClear], [1, finish.cheek],
  ]);
  ctx.fillRect(0, 767, 1343, 47);
  ctx.fillStyle = framedGradient(ctx, 0, 0, 1343, 0, [
    [0, clear], [.008, clear], [.02, finish.shine], [.05, clear], [.95, clear], [.98, finish.shine], [.992, clear], [1, clear],
  ]);
  ctx.fillRect(0, 767, 1343, 47);
  ctx.restore();

  // 开盖凹槽
  ctx.fillStyle = framedGradient(ctx, 569, 0, 774, 0, [
    [0, finish.recess[0]], [.06, finish.recess[1]], [.2, finish.recess[2]], [.8, finish.recess[2]], [.94, finish.recess[1]], [1, finish.recess[0]],
  ]);
  framedRoundRect(ctx, 569, 767, 205, 13.5, [0, 0, 11, 11]);
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 0, 0, .16)";
  ctx.lineWidth = .8;
  ctx.stroke();
}

// ---------- 画面背景 ----------

function framedDrawBackdrop(ctx, width, height, type) {
  if (type === "transparent") return;
  if (type === "color") {
    ctx.fillStyle = $("#framedBackdropColor").value;
    ctx.fillRect(0, 0, width, height);
    return;
  }
  ctx.fillStyle = framedGradient(ctx, 0, 0, 0, height, [
    [0, "#050c2b"], [.16, "#0a1a5c"], [.38, "#1536ad"], [.6, "#1f5ae6"], [.8, "#4c97f8"], [.93, "#8fd2fb"], [1, "#b4effa"],
  ]);
  ctx.fillRect(0, 0, width, height);
  // 固定种子，保证每次预览和导出的星点位置一致。
  let seed = 20261222;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const size = Math.max(width, height) / 1538;
  for (let i = 0; i < 110; i += 1) {
    const x = random() * width;
    const depth = random();
    const y = depth * depth * height * .6;
    const alpha = (.12 + random() * .5) * (1 - y / (height * .62));
    ctx.fillStyle = `rgba(190, 212, 255, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, (.45 + random() * 1.1) * size, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---------- 合成 ----------

function framedLoadDeviceFrame(device) {
  if (!device.frame) return Promise.resolve(null);
  if (framedState.assetCache.has(device.label)) return framedState.assetCache.get(device.label);
  const loading = framedLoadImage(device.frame).catch(error => {
    framedState.assetCache.delete(device.label);
    throw error;
  });
  framedState.assetCache.set(device.label, loading);
  return loading;
}

function framedLoadDockIcons() {
  if (!framedState.dockIcons) {
    const names = framedDockItems.filter(Boolean).map(item => item.icon);
    framedState.dockIcons = Promise.all(names.map(name => (
      framedLoadImage(`./assets/dock-icons/${name}.png`).then(image => [name, image])
    ))).then(Object.fromEntries).catch(error => {
      framedState.dockIcons = null;
      throw error;
    });
  }
  return framedState.dockIcons;
}

function framedSyncControls(device) {
  const isWindowMode = device.kind === "laptop" && $("#framedFit").value === "contain";
  $("#framedWindowSection").hidden = !isWindowMode;
  $("#framedBackdropColorPreview").style.background = $("#framedBackdropColor").value;
  $("#framedWindowScaleValue").textContent = `${$("#framedWindowScale").value}%`;
  $("#framedWindowRadiusValue").textContent = $("#framedWindowRadius").value;
}

function framedScheduleRender() {
  cancelAnimationFrame(framedState.renderFrame);
  framedState.renderFrame = requestAnimationFrame(framedRender);
}

async function framedRender() {
  const device = framedDevices[$("#framedDevice").value] || framedDevices.officialMacbookSilver;
  framedSyncControls(device);
  const token = ++framedState.renderToken;
  const content = framedState.content;
  $("#framedPreview").classList.toggle("has-image", Boolean(content.shot));
  if (!content.shot) {
    $("#framedExport").disabled = true;
    framedWorkspace.layout();
    imageModuleStatusText("framed", "把截图拖进画布，或直接粘贴");
    return;
  }

  // 自定义壁纸没有系统归属，跟随设备显示对应的桌面界面。
  const selectedSystem = $("#framedSystem").value;
  const system = selectedSystem === "custom" ? (device.os || "macos") : selectedSystem;
  let frame;
  let dockIcons;
  try {
    [frame, dockIcons] = await Promise.all([
      framedLoadDeviceFrame(device),
      device.kind === "laptop" && system.startsWith("macos") ? framedLoadDockIcons() : null,
    ]);
  } catch (error) {
    if (token !== framedState.renderToken) return;
    $("#framedExport").disabled = true;
    imageModuleStatusText("framed", `${device.label} 的素材读取失败，请刷新后重试`);
    return;
  }
  if (token !== framedState.renderToken) return;

  const ratio = device.kind === "laptop"
    ? FRAMED_PIXEL_RATIO * 1343 / device.width
    : 1.5;
  const deviceWidth = Math.round(device.width * ratio);
  const deviceHeight = Math.round(device.height * ratio);
  const marginX = Math.round(device.kind === "laptop" ? deviceWidth * .0725 : deviceWidth * .16);
  const marginTop = Math.round(device.kind === "laptop" ? deviceHeight * .064 : deviceWidth * .16);
  const marginBottom = Math.round(device.kind === "laptop" ? deviceHeight * .12 : deviceWidth * .16);

  const screen = framedCreateCanvas(device.screen.width * deviceWidth, device.screen.height * deviceHeight);
  const drawScreen = device.kind === "laptop" ? framedDrawLaptopScreen : framedDrawPhoneScreen;
  const shotArea = drawScreen(screen.ctx, screen.canvas.width, screen.canvas.height, {
    shot: content.shot,
    crop: content.shotCrops[$("#framedTrim").checked ? "clean" : "full"],
    wallpaper: framedState.wallpaper,
    fit: $("#framedFit").value,
    system,
    dockIcons,
    appName: $("#framedAppName").value.trim() || "访达",
    windowScale: Number($("#framedWindowScale").value) / 100,
    windowRadius: Number($("#framedWindowRadius").value),
    windowShadow: $("#framedWindowShadow").checked,
  });

  const body = framedCreateCanvas(deviceWidth, deviceHeight);
  if (device.finish) {
    body.ctx.scale(deviceWidth / device.width, deviceHeight / device.height);
    framedDrawMacbook(body.ctx, screen.canvas, device.finish);
  } else {
    const { radius, hole } = device.aperture;
    const screenX = device.screen.left * device.width;
    const screenY = device.screen.top * device.height;
    const screenWidth = device.screen.width * device.width;
    const screenHeight = device.screen.height * device.height;
    const aperture = new Path2D();
    // 屏幕内容向黑边里多伸出一点，避免抗锯齿在接缝处露出细线。
    const bleed = device.official ? 1.5 : .8;
    aperture.roundRect(-bleed, -bleed, screenWidth + bleed * 2, screenHeight + bleed * 2, [radius].flat().map(value => value + bleed));
    if (hole && !device.official) aperture.roundRect(...hole);
    body.ctx.scale(deviceWidth / device.width, deviceHeight / device.height);
    if (!device.official) body.ctx.drawImage(frame, 0, 0, device.width, device.height);
    body.ctx.save();
    body.ctx.translate(screenX, screenY);
    if (!device.official) {
      // 重绘版素材在屏幕边缘自带一圈浅色描边，先涂黑。
      body.ctx.strokeStyle = "#08090b";
      body.ctx.lineWidth = 5;
      body.ctx.beginPath();
      body.ctx.roundRect(0, 0, screenWidth, screenHeight, radius);
      body.ctx.stroke();
    }
    body.ctx.clip(aperture, "evenodd");
    body.ctx.drawImage(screen.canvas, -bleed, -bleed, screenWidth + bleed * 2, screenHeight + bleed * 2);
    body.ctx.restore();
    if (device.official) body.ctx.drawImage(frame, 0, 0, device.width, device.height);
  }

  const canvas = $("#framedCanvas");
  canvas.width = deviceWidth + marginX * 2;
  canvas.height = deviceHeight + marginTop + marginBottom;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  const backdrop = $("#framedBackdrop").value;
  framedDrawBackdrop(ctx, canvas.width, canvas.height, backdrop);
  ctx.save();
  if ($("#framedShadow").checked) {
    ctx.shadowColor = "rgba(6, 18, 52, .3)";
    ctx.shadowBlur = marginBottom * .3;
    ctx.shadowOffsetY = marginBottom * .1;
  }
  ctx.drawImage(body.canvas, marginX, marginTop);
  ctx.restore();

  framedState.shotBounds = {
    x: marginX + device.screen.left * deviceWidth + shotArea.x,
    y: marginTop + device.screen.top * deviceHeight + shotArea.y,
    width: shotArea.width,
    height: shotArea.height,
  };
  canvas.style.visibility = "";
  framedWorkspace.layout();
  $("#framedExport").disabled = false;
  const kind = backdrop === "transparent" ? "透明底 PNG" : " PNG";
  imageModuleStatusText("framed", `${device.label} · ${canvas.width} × ${canvas.height} · 可导出${kind}`);
}

async function framedSetWallpaper() {
  const key = $("#framedSystem").value;
  const token = ++framedState.wallpaperToken;
  try {
    let wallpaper = framedState.wallpaperCache.get(key);
    if (!wallpaper) {
      wallpaper = await framedWallpaper(key);
      if (wallpaper && key !== "custom") framedState.wallpaperCache.set(key, wallpaper);
    }
    if (token !== framedState.wallpaperToken) return;
    framedState.wallpaper = wallpaper || null;
    framedRender();
  } catch (error) {
    if (token !== framedState.wallpaperToken) return;
    framedState.wallpaper = null;
    await framedRender();
    imageModuleStatusText("framed", "壁纸读取失败，请换一个预设");
  }
}

function framedIsActive() {
  return Boolean($("#framed")?.classList.contains("active"));
}

// ---------- 截图的导入、点选、编辑和删除 ----------

// 读取期间可能切到别的画布，截图仍放进开始导入时的那个画布。
async function framedLoadScreenshotFile(file, content = framedState.content, { keepZoom = false } = {}) {
  try {
    const url = URL.createObjectURL(file);
    const image = await framedLoadImage(url);
    if (content.shotUrl) URL.revokeObjectURL(content.shotUrl);
    content.shotCrops = framedMeasureShot(image);
    content.shot = image;
    content.shotFile = file;
    content.shotUrl = url;
    content.shotName = file.name;
    framedWorkspace.renderTabs();
    if (content === framedState.content) {
      if (!keepZoom) framedWorkspace.resetZoom();
      framedState.selected = false;
      await framedRender();
    }
    return true;
  } catch (error) {
    imageModuleStatusText("framed", "图片读取失败，请换一张图片");
    return false;
  }
}

// 单张：放进当前画布，已有截图就替换。多张：每张一张画布，当前画布空着就先用它。
async function framedImportFiles(fileList) {
  const files = Array.from(fileList || []).filter(file => file.type.startsWith("image/"));
  if (!files.length) {
    imageModuleStatusText("framed", "只支持导入图片文件");
    return;
  }
  if (files.length === 1) {
    await framedLoadScreenshotFile(files[0]);
    return;
  }
  let target = framedState.content;
  for (const [index, file] of files.entries()) {
    if (target.shot) target = framedWorkspace.create();
    if (!target) {
      imageModuleStatusText("framed", `最多支持 ${BG_TAB_LIMIT} 个画布标签，还有 ${files.length - index} 张没有导入`);
      return;
    }
    await framedLoadScreenshotFile(file, target);
  }
}

function framedSyncSelection() {
  const content = framedState.content;
  const bounds = content.shot && framedState.selected ? framedState.shotBounds : null;
  syncCanvasSelectionOverlay($("#framedPreview"), $("#framedCanvas"), $("#framedSelectionOverlay"), bounds);
}

function framedSelectShot(selected) {
  framedState.selected = selected;
  framedSyncSelection();
}

function framedShotAtEvent(event) {
  const bounds = framedState.shotBounds;
  const canvas = $("#framedCanvas");
  const rect = canvas.getBoundingClientRect();
  if (!framedState.content.shot || !bounds || !rect.width) return false;
  const x = (event.clientX - rect.left) * canvas.width / rect.width;
  const y = (event.clientY - rect.top) * canvas.height / rect.height;
  return x >= bounds.x && x <= bounds.x + bounds.width && y >= bounds.y && y <= bounds.y + bounds.height;
}

function framedHideMenu() {
  $("#framedContextMenu").hidden = true;
}

function framedShowMenu(event) {
  const menu = $("#framedContextMenu");
  menu.style.left = `${Math.min(event.clientX, window.innerWidth - 160)}px`;
  menu.style.top = `${Math.min(event.clientY, window.innerHeight - 100)}px`;
  menu.hidden = false;
}

function framedRemoveShot() {
  framedHideMenu();
  const content = framedState.content;
  if (!content.shot) return;
  URL.revokeObjectURL(content.shotUrl);
  Object.assign(content, createFramedContent());
  framedState.shotBounds = null;
  framedSelectShot(false);
  framedWorkspace.resetZoom();
  framedWorkspace.renderTabs();
  framedRender();
}

async function framedOpenInEditor() {
  framedHideMenu();
  const content = framedState.content;
  const file = content.shotFile;
  if (!file) return;
  const hint = "编辑完成后按 Ctrl/⌘ S 同步回带框截图。";
  // 这张截图已经在高级编辑里开着，就回到那张画布接着改。
  const opened = imageEditorTabList.find(tab => (
    tab.state.sourceFramed?.content === content && tab.state.sourceFramed.file === file
  ));
  if (!opened && imageEditorState.hasImage && imageEditorTabList.length >= IMAGE_EDITOR_TAB_LIMIT) {
    imageModuleStatusText("framed", `高级编辑最多支持 ${IMAGE_EDITOR_TAB_LIMIT} 个画布标签，请先关掉一个`);
    return;
  }
  showTab("imageEditor");
  if (opened) {
    switchImageEditorTab(opened.id);
  } else {
    if (imageEditorState.hasImage) createImageEditorTab();
    await loadImageEditorFile(file, { framed: { content, file } });
  }
  imageEditorStatus(`已从带框截图打开；${hint}`);
}

// 高级编辑里按 ⌘S：把编辑结果放回原来那张带框截图。
async function framedReceiveEdited(editor) {
  const { content, file } = editor.sourceFramed;
  const sourceExists = () => framedWorkspace.has(content) && content.shotFile === file;
  const missing = "来源截图已不在带框截图里（可能已删除、替换，或画布已关闭），无法同步。";
  if (!sourceExists()) {
    imageEditorStatus(missing);
    return false;
  }
  const blob = await new Promise(resolve => editor.documentCanvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("生成编辑结果失败，请重试。");
  if (!sourceExists()) {
    imageEditorStatus(missing);
    return false;
  }
  const edited = new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.png`, { type: "image/png" });
  if (!await framedLoadScreenshotFile(edited, content, { keepZoom: true })) {
    throw new Error("同步失败，请重试。");
  }
  editor.sourceFramed = { content, file: edited };
  imageEditorStatus("已同步到带框截图。");
  return true;
}

// ---------- 侧边栏里的设备缩略图 ----------

let framedThumbsDrawn = false;

function framedDrawDeviceThumbs() {
  if (framedThumbsDrawn) return;
  framedThumbsDrawn = true;
  $$("[data-device-thumb]").forEach(async canvas => {
    const device = framedDevices[canvas.dataset.deviceThumb];
    const scale = Math.min(176 / device.width, 112 / device.height);
    try {
      const frame = await framedLoadDeviceFrame(device);
      canvas.width = Math.round(device.width * scale);
      canvas.height = Math.round(device.height * scale);
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingQuality = "high";
      ctx.scale(scale, scale);
      const x = device.screen.left * device.width;
      const y = device.screen.top * device.height;
      const width = device.screen.width * device.width;
      const height = device.screen.height * device.height;
      const paint = (target, left, top) => {
        target.fillStyle = framedGradient(target, left, top, left + width, top + height, [[0, "#2f6bff"], [1, "#9ed0ff"]]);
      };
      if (device.finish) {
        const screen = framedCreateCanvas(width, height);
        paint(screen.ctx, 0, 0);
        screen.ctx.fillRect(0, 0, width, height);
        framedDrawMacbook(ctx, screen.canvas, device.finish);
        return;
      }
      if (!device.official) ctx.drawImage(frame, 0, 0, device.width, device.height);
      paint(ctx, x, y);
      ctx.beginPath();
      ctx.roundRect(x, y, width, height, device.aperture.radius);
      ctx.fill();
      if (device.official) ctx.drawImage(frame, 0, 0, device.width, device.height);
    } catch (error) {
      framedThumbsDrawn = false;   // 素材没读到，下次进入模块时重画
    }
  });
}

function framedShowDeviceGroup(group) {
  $$("[data-device-group]").forEach(button => button.classList.toggle("active", button.dataset.deviceGroup === group));
  $$("[data-device-list]").forEach(list => { list.hidden = list.dataset.deviceList !== group; });
}

function framedShowContent(content) {
  framedState.content = content;
  // 作废上一个画布还没画完的结果，并先藏起旧画面，等新画面画好再显示。
  framedState.renderToken += 1;
  $("#framedCanvas").style.visibility = "hidden";
  $("#framedExport").disabled = true;
  framedState.shotBounds = null;
  framedState.selected = false;
  framedShowDeviceGroup(framedDevices[$("#framedDevice").value]?.official ? "official" : "drawn");
  framedSetWallpaper();
}

function framedImportClipboard(event) {
  const files = clipboardImageFiles(event);
  if (!files.length) return false;
  event.preventDefault();
  framedImportFiles(files);
  return true;
}

// 自定义壁纸是图片文件，localStorage 放不下，改存 IndexedDB，刷新后仍能继续用。
function framedWallpaperStore(mode, run) {
  return new Promise((resolve, reject) => {
    const opening = indexedDB.open("xiaobian-box-framed", 1);
    opening.onupgradeneeded = () => opening.result.createObjectStore("files");
    opening.onerror = () => reject(opening.error);
    opening.onsuccess = () => {
      const db = opening.result;
      const transaction = db.transaction("files", mode);
      const request = run(transaction.objectStore("files"));
      transaction.oncomplete = () => { db.close(); resolve(request.result); };
      transaction.onabort = () => { db.close(); reject(transaction.error); };
    };
  });
}

async function framedUseCustomWallpaper(file) {
  const wallpaper = await framedLoadImage(URL.createObjectURL(file));
  framedState.customWallpaper = wallpaper;
  framedState.wallpaperCache.set("custom", wallpaper);
  $("#framedCustomPreview").style.backgroundImage = `url("${wallpaper.src}")`;
  $("#framedCustomTile").classList.add("has-wallpaper");
  if ($("#framedSystem").value === "custom") framedSetWallpaper();
}

async function framedRestoreCustomWallpaper() {
  try {
    const saved = await framedWallpaperStore("readonly", store => store.get("wallpaper"));
    // 读取期间用户已经另选了一张，就不再覆盖。
    if (!saved || framedState.customWallpaper) return;
    await framedUseCustomWallpaper(saved.file);
  } catch (error) { /* 浏览器禁用存储时只是不记忆 */ }
}

function framedLegacySettings() {
  try {
    return { framedAppName: localStorage.getItem(FRAMED_APP_NAME_KEY) || "" };
  } catch (error) {
    return null;
  }
}

function bindFramedScreenshot() {
  $("#framedEmptyImport").onclick = () => $("#framedFile").click();
  $("#framedFile").onchange = event => {
    framedImportFiles(event.target.files);
    event.target.value = "";
  };
  $$("[data-device-group]").forEach(button => {
    button.onclick = () => framedShowDeviceGroup(button.dataset.deviceGroup);
  });
  // 还没有自定义壁纸时，点这一格就去选图片；有了以后点它是使用，角上的小按钮是更换。
  $("#framedCustomTile [data-value]").addEventListener("click", event => {
    if (framedState.customWallpaper) return;
    event.stopPropagation();
    $("#framedCustomWallpaper").click();
  });
  $("#framedCustomReplace").onclick = () => $("#framedCustomWallpaper").click();
  $("#framedCustomWallpaper").onchange = async event => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    try {
      await framedUseCustomWallpaper(file);
      chooseSelectValue($("#framedSystem"), "custom");
    } catch (error) {
      imageModuleStatusText("framed", "自定义壁纸读取失败，请换一张图片");
      return;
    }
    framedWallpaperStore("readwrite", store => store.put({ file, name: file.name }, "wallpaper"))
      .catch(() => { /* 存不下时本次照常使用，只是不记忆 */ });
  };
  $("#framedSystem").onchange = framedSetWallpaper;
  ["#framedDevice", "#framedFit", "#framedTrim", "#framedBackdrop", "#framedShadow", "#framedWindowShadow"].forEach(selector => {
    $(selector).onchange = framedScheduleRender;
  });
  ["#framedAppName", "#framedWindowScale", "#framedWindowRadius"].forEach(selector => {
    $(selector).oninput = framedScheduleRender;
  });
  // 挑了颜色就直接切到纯色背景。
  $("#framedBackdropColor").oninput = () => {
    chooseSelectValue($("#framedBackdrop"), "color");
    framedScheduleRender();
  };
  $("#framedExport").onclick = () => $("#framedCanvas").toBlob(blob => {
    if (blob) downloadBlob(blob, `带框截图-${$("#framedDevice").value}.png`);
  }, "image/png");

  // 放大后按住画面拖动，查看其他部分。
  const stage = $("#framedPreview");
  const canvas = $("#framedCanvas");
  let pan = null;
  let panned = false;
  canvas.addEventListener("pointerdown", event => {
    panned = false;
    if (event.button !== 0 || framedWorkspace.zoom() <= 1.001) return;
    canvas.setPointerCapture(event.pointerId);
    pan = { x: event.clientX, y: event.clientY, left: stage.scrollLeft, top: stage.scrollTop };
    canvas.classList.add("is-dragging");
  });
  canvas.addEventListener("pointermove", event => {
    if (!pan) return;
    if (Math.hypot(event.clientX - pan.x, event.clientY - pan.y) > 4) panned = true;
    stage.scrollLeft = pan.left - (event.clientX - pan.x);
    stage.scrollTop = pan.top - (event.clientY - pan.y);
  });
  ["pointerup", "pointercancel"].forEach(type => canvas.addEventListener(type, () => {
    pan = null;
    canvas.classList.remove("is-dragging");
  }));

  // 点截图选中，点别处取消；右键截图打开菜单。
  stage.addEventListener("click", event => {
    if (!panned) framedSelectShot(framedShotAtEvent(event));
  });
  stage.addEventListener("contextmenu", event => {
    if (!framedShotAtEvent(event)) return;
    event.preventDefault();
    framedSelectShot(true);
    framedShowMenu(event);
  });
  stage.addEventListener("scroll", framedSyncSelection);
  $("#framedEditShot").onclick = () => framedOpenInEditor().catch(error => imageEditorStatus(error.message));
  $("#framedDeleteShot").onclick = framedRemoveShot;
  document.addEventListener("pointerdown", event => {
    if (!event.target.closest("#framedContextMenu")) framedHideMenu();
  });
  document.addEventListener("keydown", event => {
    if (!framedIsActive() || !framedState.selected) return;
    if (event.target?.matches?.('textarea, select, input:not([type="checkbox"])')) return;
    if (event.key === "Escape") {
      framedHideMenu();
      framedSelectShot(false);
    } else if ((event.key === "Delete" || event.key === "Backspace") && !event.metaKey && !event.ctrlKey) {
      event.preventDefault();
      framedRemoveShot();
    }
  });

  framedWorkspace.create();
  framedRestoreCustomWallpaper();
}

const framedWorkspace = createCanvasWorkspace({
  id: "framed",
  stage: $("#framedPreview"),
  canvas: $("#framedCanvas"),
  settingIds: FRAMED_SETTING_IDS,
  legacySettings: framedLegacySettings(),
  createContent: createFramedContent,
  contentTitle: content => content.shotName,
  hasContent: content => Boolean(content.shot),
  naturalSize: () => $("#framedCanvas"),
  show: framedShowContent,
  onLayout: framedSyncSelection,
  dispose: content => { if (content.shotUrl) URL.revokeObjectURL(content.shotUrl); },
  status: message => imageModuleStatusText("framed", message),
});

bindFramedScreenshot();
if (framedIsActive()) framedDrawDeviceThumbs();
