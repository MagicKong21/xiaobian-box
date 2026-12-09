// 拼贴墙：把多张截图排成倾斜、错落的卡片墙，四边用 S 形曲线淡出，导出透明 PNG。
// 依赖 app.js 里的 $、$$、loadImage、downloadBlob、addEasedAlphaStops、IMAGE_EXPORT_WIDTH。
// 所有长度都按「导出宽 2000 px」设计，预览时按比例缩小，保证预览和导出排版一致。

const collageState = {
  items: [],
  nextId: 1,
  panX: 0,
  panY: 0,
  frame: 0,
  drag: null,
};

const COLLAGE_PREVIEW_WIDTH = 1200;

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

function collageRoundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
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
    collageRoundRectPath(ctx, card.x, card.y, card.w, card.h, radius);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.restore();
  }
  ctx.save();
  collageRoundRectPath(ctx, card.x, card.y, card.w, card.h, radius);
  ctx.clip();
  ctx.drawImage(card.item.img, card.x, card.y, card.w, card.h);
  ctx.restore();
  // 极淡的描边：白色卡片放在浅色海报上也能看出边界。
  ctx.save();
  collageRoundRectPath(ctx, card.x, card.y, card.w, card.h, radius);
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

function scheduleCollageRender() {
  cancelAnimationFrame(collageState.frame);
  collageState.frame = requestAnimationFrame(() => {
    const canvas = $("#collageCanvas");
    const hasItems = collageState.items.length > 0;
    $("#collageStage").classList.toggle("has-image", hasItems);
    $("#collageExport").disabled = !hasItems;
    $("#collageClear").disabled = !hasItems;
    renderCollageTo(canvas, COLLAGE_PREVIEW_WIDTH);
    if (hasItems) {
      const ratio = collageSettings().ratio;
      collageStatus(`共 ${collageState.items.length} 张 · 导出 ${IMAGE_EXPORT_WIDTH} × ${Math.round(IMAGE_EXPORT_WIDTH / ratio)} px 透明 PNG`);
    } else {
      collageStatus("请先导入截图");
    }
  });
}

function renderCollageThumbs() {
  const list = $("#collageThumbs");
  list.textContent = "";
  collageState.items.forEach(item => {
    const thumb = document.createElement("div");
    thumb.className = "collage-thumb";
    thumb.title = item.name;
    const img = document.createElement("img");
    img.src = item.url;
    img.alt = item.name;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "collage-thumb-remove";
    remove.textContent = "×";
    remove.title = "移除这张";
    remove.setAttribute("aria-label", `移除 ${item.name}`);
    remove.onclick = () => removeCollageItem(item.id);
    thumb.append(img, remove);
    list.appendChild(thumb);
  });
  $("#collageCount").textContent = `${collageState.items.length} 张`;
}

async function addCollageFiles(files) {
  const images = Array.from(files || []).filter(file => file.type.startsWith("image/"));
  if (!images.length) {
    collageStatus("只支持导入图片文件");
    return;
  }
  for (const file of images) {
    try {
      const img = await loadImage(file);
      collageState.items.push({ id: collageState.nextId++, img, url: img.src, name: file.name || "截图" });
    } catch (error) {
      collageStatus(`无法读取 ${file.name || "图片"}`);
    }
  }
  renderCollageThumbs();
  scheduleCollageRender();
}

function removeCollageItem(id) {
  const index = collageState.items.findIndex(item => item.id === id);
  if (index < 0) return;
  URL.revokeObjectURL(collageState.items[index].url);
  collageState.items.splice(index, 1);
  renderCollageThumbs();
  scheduleCollageRender();
}

function clearCollage() {
  collageState.items.forEach(item => URL.revokeObjectURL(item.url));
  collageState.items = [];
  collageState.panX = 0;
  collageState.panY = 0;
  renderCollageThumbs();
  scheduleCollageRender();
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
  $("#collageImport").onclick = () => $("#collageFile").click();
  $("#collageEmptyImport").onclick = () => $("#collageFile").click();
  $("#collageFile").onchange = event => {
    addCollageFiles(event.target.files);
    event.target.value = "";
  };
  $("#collageClear").onclick = clearCollage;
  $("#collageExport").onclick = exportCollage;
  $$("#collage input[type='range']").forEach(input => {
    const output = $(`#${input.id}Value`);
    const sync = () => {
      if (output) output.textContent = `${input.value}${input.dataset.unit || ""}`;
      scheduleCollageRender();
    };
    input.addEventListener("input", sync);
  });
  ["collageRatio", "collageRepeat"].forEach(id => $(`#${id}`).addEventListener("change", scheduleCollageRender));
  $("#collagePreviewBg").addEventListener("change", event => {
    $("#collageStage").classList.toggle("is-gray-preview", event.target.checked);
  });

  const canvas = $("#collageCanvas");
  canvas.addEventListener("pointerdown", event => {
    if (!collageState.items.length) return;
    canvas.setPointerCapture(event.pointerId);
    collageState.drag = { x: event.clientX, y: event.clientY, panX: collageState.panX, panY: collageState.panY };
    canvas.classList.add("is-dragging");
  });
  canvas.addEventListener("pointermove", event => {
    const drag = collageState.drag;
    if (!drag) return;
    const scale = canvas.clientWidth || 1;
    collageState.panX = drag.panX + (event.clientX - drag.x) / scale;
    collageState.panY = drag.panY + (event.clientY - drag.y) / scale;
    scheduleCollageRender();
  });
  const endDrag = () => {
    collageState.drag = null;
    canvas.classList.remove("is-dragging");
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("dblclick", () => {
    collageState.panX = 0;
    collageState.panY = 0;
    scheduleCollageRender();
  });
  scheduleCollageRender();
}

bindCollage();
