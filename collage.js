// 拼贴墙：把多张截图排成倾斜、错落的卡片墙，四边用 S 形曲线淡出，导出透明 PNG。
// 依赖 app.js 里的 $、$$、loadImage、downloadBlob、addEasedAlphaStops、IMAGE_EXPORT_WIDTH，
// workspace.js 的画布标签、缩放和设置记忆，以及 library.js 的素材库。
// 所有长度都按「导出宽 2000 px」设计，预览时按比例缩小，保证预览和导出排版一致。

// 每个画布一份内容，collageState 始终指向当前画布的那一份。
function createCollageContent() {
  return { items: [], selected: new Set(), panX: 0, panY: 0 };
}
let collageState = createCollageContent();
let collageNextId = 1;
let collageFrame = 0;
let collageDrag = null;
let collageLibrary = null;
let collageMenuKey = "";

const COLLAGE_PREVIEW_WIDTH = 1200;
const COLLAGE_SETTING_IDS = [
  "collageRatio", "collageSize", "collageGap", "collageStagger", "collageAngle", "collageRadius",
  "collageShadow", "collageRepeat", "collageFadeLeft", "collageFadeRight", "collageFadeTop",
  "collageFadeBottom", "collagePreviewBg",
];

function collageSettings() {
  const num = id => Number($(`#${id}`).value);
  return {
    ratio: num("collageRatio"),
    size: num("collageSize") / 100,
    gap: num("collageGap") / 100,
    stagger: num("collageStagger") / 100,
    angle: num("collageAngle") * Math.PI / 180,
    radius: num("collageRadius"),
    shadow: num("collageShadow") / 100,
    repeat: $("#collageRepeat").checked,
    fade: {
      left: num("collageFadeLeft") / 100,
      right: num("collageFadeRight") / 100,
      top: num("collageFadeTop") / 100,
      bottom: num("collageFadeBottom") / 100,
    },
  };
}

function collageMod(value, n) {
  return ((value % n) + n) % n;
}

// 计算每张卡片在「旋转后坐标系」里的位置。坐标原点是卡片墙中心。
function collageLayout(width, height, settings) {
  const items = collageState.items;
  const n = items.length;
  if (!n) return [];
  const cardW = width * settings.size;
  const gap = width * settings.gap;
  const pitch = cardW + gap;
  const heightOf = item => cardW * item.img.naturalHeight / item.img.naturalWidth;
  const avgH = items.reduce((sum, item) => sum + heightOf(item), 0) / n;
  const columnOffset = col => (collageMod(col, 2) === 1 ? settings.stagger * avgH : 0);
  const cards = [];

  if (!settings.repeat) {
    // 不重复：素材按列依次排好，每列各自上下居中，奇数列再错开一点。
    const cols = Math.max(1, Math.round(Math.sqrt(n * avgH / cardW)));
    const firstCol = -(cols - 1) / 2;
    for (let c = 0; c < cols; c += 1) {
      const column = items.filter((_, index) => index % cols === c);
      const total = column.reduce((sum, item) => sum + heightOf(item), 0) + gap * (column.length - 1);
      let y = -total / 2 + columnOffset(c) - settings.stagger * avgH / 2;
      column.forEach(item => {
        const h = heightOf(item);
        cards.push({ item, x: (firstCol + c) * pitch - cardW / 2, y, w: cardW, h });
        y += h + gap;
      });
    }
    return cards;
  }

  // 重复铺满：先算出画布四角在旋转坐标里的范围，再按列向上、向下补卡片直到盖满。
  const originX = width / 2 + collageState.panX * width;
  const originY = height / 2 + collageState.panY * width;
  const cos = Math.cos(-settings.angle);
  const sin = Math.sin(-settings.angle);
  const corners = [[0, 0], [width, 0], [width, height], [0, height]].map(([x, y]) => {
    const dx = x - originX;
    const dy = y - originY;
    return [dx * cos - dy * sin, dx * sin + dy * cos];
  });
  const minX = Math.min(...corners.map(p => p[0]));
  const maxX = Math.max(...corners.map(p => p[0]));
  const minY = Math.min(...corners.map(p => p[1]));
  const maxY = Math.max(...corners.map(p => p[1]));
  // 相邻列的素材顺序错开，避免同一张图左右挨着。
  const step = n > 2 ? Math.floor(n / 2) + 1 : 1;
  const firstCol = Math.floor((minX - cardW / 2) / pitch);
  const lastCol = Math.ceil((maxX + cardW / 2) / pitch);
  for (let col = firstCol; col <= lastCol; col += 1) {
    const x = col * pitch - cardW / 2;
    const start = collageMod(col * step, n);
    const base = columnOffset(col) - avgH / 2;
    let y = base;
    for (let j = 0; y < maxY; j += 1) {
      const item = items[collageMod(start + j, n)];
      const h = heightOf(item);
      cards.push({ item, x, y, w: cardW, h });
      y += h + gap;
    }
    y = base;
    for (let j = -1; y > minY; j -= 1) {
      const item = items[collageMod(start + j, n)];
      const h = heightOf(item);
      y -= h + gap;
      cards.push({ item, x, y, w: cardW, h });
    }
  }
  return cards;
}

function drawCollageCard(ctx, card, unit, settings) {
  const radius = settings.radius * unit;
  if (settings.shadow > 0) {
    ctx.save();
    ctx.shadowColor = `rgba(16, 24, 40, ${(0.32 * settings.shadow).toFixed(3)})`;
    ctx.shadowBlur = 56 * unit * settings.shadow + 8 * unit;
    ctx.shadowOffsetY = 18 * unit * settings.shadow;
    continuousRoundedRect(ctx, card.x, card.y, card.w, card.h, radius);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.restore();
  }
  ctx.save();
  continuousRoundedRect(ctx, card.x, card.y, card.w, card.h, radius);
  ctx.clip();
  ctx.drawImage(card.item.img, card.x, card.y, card.w, card.h);
  ctx.restore();
  // 极淡的描边：白色卡片放在浅色海报上也能看出边界。
  ctx.save();
  continuousRoundedRect(ctx, card.x, card.y, card.w, card.h, radius);
  ctx.strokeStyle = "rgba(16, 24, 40, .08)";
  ctx.lineWidth = Math.max(1, 1.5 * unit);
  ctx.stroke();
  ctx.restore();
}

// 四边淡出：横、纵各一条 S 形曲线（smoothstep），用 destination-in 叠乘到画面透明度上。
function applyCollageFade(ctx, width, height, fade) {
  const edge = (distance, size) => (size > 0 ? Math.min(1, Math.max(0, distance / size)) : 1);
  ctx.save();
  ctx.globalCompositeOperation = "destination-in";
  if (fade.left > 0 || fade.right > 0) {
    const horizontal = ctx.createLinearGradient(0, 0, width, 0);
    addEasedAlphaStops(horizontal, t => edge(t, fade.left) * edge(1 - t, fade.right));
    ctx.fillStyle = horizontal;
    ctx.fillRect(0, 0, width, height);
  }
  if (fade.top > 0 || fade.bottom > 0) {
    // 纵向比例按画布高度算，横竖两个方向的「百分比」都相对各自边长。
    const vertical = ctx.createLinearGradient(0, 0, 0, height);
    addEasedAlphaStops(vertical, t => edge(t, fade.top) * edge(1 - t, fade.bottom));
    ctx.fillStyle = vertical;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.restore();
}

function renderCollageTo(canvas, width) {
  const settings = collageSettings();
  const height = Math.round(width / settings.ratio);
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, width, height);
  if (!collageState.items.length) return { width, height };
  const unit = width / IMAGE_EXPORT_WIDTH;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.translate(width / 2 + collageState.panX * width, height / 2 + collageState.panY * width);
  ctx.rotate(settings.angle);
  collageLayout(width, height, settings).forEach(card => drawCollageCard(ctx, card, unit, settings));
  ctx.restore();
  applyCollageFade(ctx, width, height, settings.fade);
  return { width, height };
}

function collageStatus(text) {
  $("#collageStatus").textContent = text;
}

// 放大查看时按导出尺寸绘制，看到的清晰度就是导出的清晰度。
function collagePreviewWidth() {
  return collageWorkspace.zoom() > 1.001 ? IMAGE_EXPORT_WIDTH : COLLAGE_PREVIEW_WIDTH;
}

function syncCollageControls() {
  $$("#collage .collage-inspector input[type='range']").forEach(input => {
    const output = $(`#${input.id}Value`);
    if (output) output.textContent = `${input.value}${input.dataset.unit || ""}`;
  });
  $("#collageStage").classList.toggle("is-gray-preview", $("#collagePreviewBg").checked);
}

function scheduleCollageRender() {
  cancelAnimationFrame(collageFrame);
  collageFrame = requestAnimationFrame(() => {
    const canvas = $("#collageCanvas");
    const hasItems = collageState.items.length > 0;
    $("#collageStage").classList.toggle("has-image", hasItems);
    $("#collageExport").disabled = !hasItems;
    renderCollageTo(canvas, collagePreviewWidth());
    collageWorkspace.layout();
    if (hasItems) {
      const ratio = collageSettings().ratio;
      collageStatus(`共 ${collageState.items.length} 张 · 导出 ${IMAGE_EXPORT_WIDTH} × ${Math.round(IMAGE_EXPORT_WIDTH / ratio)} px 透明 PNG`);
    } else {
      collageStatus("请先导入截图");
    }
  });
}

// 素材的 key 是素材 id；卡片从上到下就是卡片墙的排列顺序。
function collageLibraryRows() {
  return collageState.items.map(item => ({
    key: String(item.id),
    label: item.name,
    previewUrl: item.url,
    unused: false,
    selected: collageState.selected.has(String(item.id)),
  }));
}

function selectCollageItems(keys) {
  collageState.selected = new Set(keys);
  collageLibrary.render();
  if (keys.length > 1) collageStatus(`已选择 ${keys.length} 张，可一起拖动排序，或按 Delete 删除`);
}

function reorderCollageItems(keys, moved) {
  const byKey = new Map(collageState.items.map(item => [String(item.id), item]));
  collageState.items = keys.map(key => byKey.get(key));
  collageState.selected = new Set(moved);
  collageWorkspace.renderTabs();
  collageLibrary.render();
  scheduleCollageRender();
}

function hideCollageMenu() {
  $("#collageContextMenu").hidden = true;
}

function showCollageMenu(key, event) {
  if (!collageState.selected.has(key)) selectCollageItems([key]);
  collageMenuKey = key;
  const batch = collageState.selected.size > 1;
  const position = collageState.items.findIndex(item => String(item.id) === key);
  $("#collageMoveUp").disabled = batch || position <= 0;
  $("#collageMoveDown").disabled = batch || position === collageState.items.length - 1;
  const menu = $("#collageContextMenu");
  menu.style.left = `${Math.min(event.clientX, window.innerWidth - 160)}px`;
  menu.style.top = `${Math.min(event.clientY, window.innerHeight - 140)}px`;
  menu.hidden = false;
}

function moveCollageItem(offset) {
  hideCollageMenu();
  const keys = collageState.items.map(item => String(item.id));
  const position = keys.indexOf(collageMenuKey);
  if (position < 0 || !keys[position + offset]) return;
  [keys[position], keys[position + offset]] = [keys[position + offset], keys[position]];
  reorderCollageItems(keys, [collageMenuKey]);
}

async function addCollageFiles(files) {
  const images = Array.from(files || []).filter(file => file.type.startsWith("image/"));
  if (!images.length) {
    collageStatus("只支持导入图片文件");
    return;
  }
  // 读取期间可能切到别的画布，图片仍放进开始导入时的那个画布。
  const target = collageState;
  for (const file of images) {
    try {
      const img = await loadImage(file);
      target.items.push({ id: collageNextId++, img, url: img.src, name: file.name || "截图" });
    } catch (error) {
      collageStatus(`无法读取 ${file.name || "图片"}`);
    }
  }
  collageWorkspace.renderTabs();
  if (target !== collageState) return;
  collageLibrary.render();
  scheduleCollageRender();
}

function removeCollageItems(keys) {
  hideCollageMenu();
  const removed = new Set(keys);
  collageState.items = collageState.items.filter(item => {
    if (!removed.has(String(item.id))) return true;
    URL.revokeObjectURL(item.url);
    return false;
  });
  collageState.selected = new Set();
  if (!collageState.items.length) {
    collageState.panX = 0;
    collageState.panY = 0;
    collageWorkspace.resetZoom();
  }
  collageWorkspace.renderTabs();
  collageLibrary.render();
  scheduleCollageRender();
}

function disposeCollageContent(content) {
  content.items.forEach(item => URL.revokeObjectURL(item.url));
}

function exportCollage() {
  if (!collageState.items.length) return;
  const canvas = document.createElement("canvas");
  const { width, height } = renderCollageTo(canvas, IMAGE_EXPORT_WIDTH);
  canvas.toBlob(blob => {
    if (!blob) {
      collageStatus("导出失败，请重试");
      return;
    }
    downloadBlob(blob, "拼贴墙.png");
    collageStatus(`已导出 ${width} × ${height} px 透明 PNG`);
  }, "image/png");
}

function collageIsActive() {
  return Boolean($("#collage")?.classList.contains("active"));
}

function bindCollage() {
  collageLibrary = createMaterialLibrary({
    list: $("#collageMaterialList"),
    rows: collageLibraryRows,
    select: selectCollageItems,
    remove: removeCollageItems,
    reorder: reorderCollageItems,
    menu: showCollageMenu,
    isAvailable: collageIsActive,
    ownsSelectAll: true,
  });
  $("#collageImport").onclick = () => $("#collageFile").click();
  $("#collageEmptyImport").onclick = () => $("#collageFile").click();
  $("#collageFile").onchange = event => {
    addCollageFiles(event.target.files);
    event.target.value = "";
  };
  $("#collageMoveUp").onclick = () => moveCollageItem(-1);
  $("#collageMoveDown").onclick = () => moveCollageItem(1);
  $("#collageDelete").onclick = () => removeCollageItems([...collageState.selected]);
  document.addEventListener("pointerdown", event => {
    if (!event.target.closest("#collageContextMenu")) hideCollageMenu();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") hideCollageMenu();
  });
  $("#collageExport").onclick = exportCollage;
  COLLAGE_SETTING_IDS.forEach(id => {
    $(`#${id}`).addEventListener("input", () => {
      syncCollageControls();
      scheduleCollageRender();
    });
  });

  const canvas = $("#collageCanvas");
  canvas.addEventListener("pointerdown", event => {
    if (!collageState.items.length) return;
    canvas.setPointerCapture(event.pointerId);
    collageDrag = { x: event.clientX, y: event.clientY, panX: collageState.panX, panY: collageState.panY };
    canvas.classList.add("is-dragging");
  });
  canvas.addEventListener("pointermove", event => {
    const drag = collageDrag;
    if (!drag) return;
    const scale = canvas.clientWidth || 1;
    collageState.panX = drag.panX + (event.clientX - drag.x) / scale;
    collageState.panY = drag.panY + (event.clientY - drag.y) / scale;
    scheduleCollageRender();
  });
  const endDrag = () => {
    collageDrag = null;
    canvas.classList.remove("is-dragging");
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("dblclick", () => {
    collageState.panX = 0;
    collageState.panY = 0;
    scheduleCollageRender();
  });
  collageWorkspace.create();
}

const collageWorkspace = createCanvasWorkspace({
  id: "collage",
  stage: $("#collageStage"),
  canvas: $("#collageCanvas"),
  settingIds: COLLAGE_SETTING_IDS,
  createContent: createCollageContent,
  contentTitle: content => content.items[0]?.name || "",
  hasContent: content => content.items.length > 0,
  naturalSize: () => ({ width: COLLAGE_PREVIEW_WIDTH, height: COLLAGE_PREVIEW_WIDTH / collageSettings().ratio }),
  show: content => {
    collageState = content;
    syncCollageControls();
    collageLibrary.render();
    scheduleCollageRender();
  },
  dispose: disposeCollageContent,
  onZoom: () => {
    if ($("#collageCanvas").width !== collagePreviewWidth()) scheduleCollageRender();
  },
  status: collageStatus,
});

bindCollage();
