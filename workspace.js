// 拼贴墙与带框截图共用的画布工作区：画布标签栏、画布缩放预览、设置项记忆。
// 标签栏的外观和交互沿用 app.js 里的 setupCanvasTabBar / buildCanvasTabElements。
//
// 每个画布各有一份内容、设置和缩放比例；新画布沿用最近一次调好的设置。
// 最近一次的设置存在本机浏览器里，刷新或重开页面后继续使用。

const WORKSPACE_ZOOM_MIN = 0.5;
const WORKSPACE_ZOOM_MAX = 20;

function readStoredSettings(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return saved && typeof saved === "object" ? saved : null;
  } catch (error) {
    return null;
  }
}

function createCanvasWorkspace({
  id,               // 页面元素 id 的前缀，也是面板 id
  stage,
  canvas,
  settingIds,       // 需要记忆的控件 id
  legacySettings,   // 旧版本单独保存过的设置，首次启用时并入
  createContent,    // 新画布的空内容
  contentTitle,     // 内容对应的标签标题，空内容返回空字符串
  hasContent,
  naturalSize,      // 画布在 100% 时允许的最大显示尺寸
  show,             // 切换画布后，由模块显示对应内容
  dispose,          // 关闭画布时释放内容
  onZoom = () => {},
  onLayout = () => {},   // 画布显示尺寸更新后，同步盖在画布上的选框
  status,
}) {
  const settingsKey = `xiaobian-box-${id}-settings`;
  const wrap = $(`#${id}Tabs`);
  const zoomInput = $(`#${id}CanvasZoom`);
  const zoomValue = $(`#${id}CanvasZoomValue`);
  const tabs = [];
  let sequence = 0;
  let active = null;
  let pendingScroll = null;
  let gestureStartZoom = 1;

  // —— 设置项 ——
  const readSettings = () => Object.fromEntries(settingIds.map(settingId => {
    const control = $(`#${settingId}`);
    return [settingId, control.type === "checkbox" ? control.checked : control.value];
  }));
  const applySettings = settings => settingIds.forEach(settingId => {
    const control = $(`#${settingId}`);
    const value = settings?.[settingId];
    if (control.type === "checkbox") {
      if (typeof value === "boolean") control.checked = value;
    } else if (typeof value === "string") {
      // 已经下架的选项不套用，保持页面默认值。
      if (control.tagName === "SELECT" && !Array.from(control.options).some(option => option.value === value)) return;
      control.value = value;
    }
  });
  applySettings(readStoredSettings(settingsKey) || legacySettings);
  let latestSettings = readSettings();
  const rememberSettings = () => {
    latestSettings = readSettings();
    if (active) active.settings = latestSettings;
    try {
      localStorage.setItem(settingsKey, JSON.stringify(latestSettings));
    } catch (error) { /* 浏览器禁用存储时只是不记忆 */ }
  };
  settingIds.forEach(settingId => {
    $(`#${settingId}`).addEventListener("input", rememberSettings);
    $(`#${settingId}`).addEventListener("change", rememberSettings);
  });

  // —— 画布标签 ——
  const renderTabs = () => {
    buildCanvasTabElements(
      wrap,
      tabs.map(tab => ({ id: tab.id, title: contentTitle(tab.content) || `画布 ${tab.seq}` })),
      active?.id,
      "workspaceTabId"
    );
  };
  const select = tabId => {
    const target = tabs.find(tab => tab.id === tabId);
    if (!target || target === active) return;
    // 上一次切换还没画完就又切走时，滚动位置仍以原先记下的为准。
    if (active && !pendingScroll) active.scroll = { left: stage.scrollLeft, top: stage.scrollTop };
    active = target;
    pendingScroll = target.scroll;
    applySettings(target.settings);
    renderTabs();
    show(target.content);
  };
  const create = () => {
    if (tabs.length >= BG_TAB_LIMIT) {
      status(`最多支持 ${BG_TAB_LIMIT} 个画布标签。`);
      return null;
    }
    sequence += 1;
    const tab = {
      id: `${id}-tab-${sequence}`,
      seq: sequence,
      content: createContent(),
      settings: latestSettings,
      zoom: 1,
      scroll: { left: 0, top: 0 },
    };
    tabs.push(tab);
    select(tab.id);
    revealCanvasTabEnd(wrap);
    return tab.content;
  };
  const close = tabId => {
    const index = tabs.findIndex(tab => tab.id === tabId);
    if (index < 0) return;
    const [closed] = tabs.splice(index, 1);
    if (closed === active) {
      active = null;
      pendingScroll = null;
      if (tabs.length) select(tabs[Math.min(index, tabs.length - 1)].id);
      else create();
    } else {
      renderTabs();
    }
    dispose(closed.content);
  };
  const move = (from, to) => {
    if (from === to || !tabs[from] || !tabs[to]) return;
    const [tab] = tabs.splice(from, 1);
    tabs.splice(to, 0, tab);
    renderTabs();
  };

  // —— 画布缩放：只改画布的显示尺寸，不影响导出 ——
  const canZoom = () => Boolean(active) && hasContent(active.content);
  const measure = () => {
    const ready = canZoom();
    const zoom = ready ? active.zoom : 1;
    const percent = Math.round(zoom * 100);
    zoomInput.disabled = !ready;
    zoomInput.value = String(percent);
    zoomValue.textContent = `${percent}%`;
    stage.classList.toggle("at-base-zoom", zoom <= 1.001);
    if (!ready) pendingScroll = null;
    // 模块没显示时量不到尺寸，等它显示出来由 ResizeObserver 补一次。
    if (!ready || !stage.offsetWidth) return;
    const style = getComputedStyle(stage);
    const sum = (...names) => names.reduce((total, name) => total + parseFloat(style[name]), 0);
    // 用外框尺寸推算，避免滚动条出现、消失时画布跟着变大变小。
    const availableWidth = stage.offsetWidth - sum("paddingLeft", "paddingRight", "borderLeftWidth", "borderRightWidth");
    const availableHeight = stage.offsetHeight - sum("paddingTop", "paddingBottom", "borderTopWidth", "borderBottomWidth");
    const { width, height } = naturalSize();
    const scale = Math.max(0.01, Math.min(1, availableWidth / width, availableHeight / height)) * zoom;
    canvas.style.width = `${width * scale}px`;
    canvas.style.height = `${height * scale}px`;
    canvas.style.imageRendering = zoom >= 4 ? "pixelated" : "auto";
    if (pendingScroll) {
      stage.scrollLeft = pendingScroll.left;
      stage.scrollTop = pendingScroll.top;
      pendingScroll = null;
    }
  };
  const layout = () => {
    measure();
    onLayout();
  };
  const zoomAt = (nextZoom, clientX, clientY) => {
    if (!canZoom()) return;
    const before = canvas.getBoundingClientRect();
    const ratio = (point, start, size) => (size ? Math.max(0, Math.min(1, (point - start) / size)) : 0.5);
    const ratioX = ratio(clientX, before.left, before.width);
    const ratioY = ratio(clientY, before.top, before.height);
    active.zoom = Math.max(WORKSPACE_ZOOM_MIN, Math.min(WORKSPACE_ZOOM_MAX, nextZoom));
    layout();
    const after = canvas.getBoundingClientRect();
    stage.scrollLeft += after.left + ratioX * after.width - clientX;
    stage.scrollTop += after.top + ratioY * after.height - clientY;
    onZoom();
  };
  const zoomAtCenter = nextZoom => {
    const rect = stage.getBoundingClientRect();
    zoomAt(nextZoom, rect.left + rect.width / 2, rect.top + rect.height / 2);
  };
  zoomInput.addEventListener("input", () => zoomAtCenter(Number(zoomInput.value) / 100));
  // 触控板捏合在 Chrome / Edge 里是带 ctrlKey 的滚轮事件，在 Safari 里是 gesture 事件。
  // 阻止整页缩放由 app.js 的全局监听统一负责。
  stage.addEventListener("wheel", event => {
    if (!event.ctrlKey || !canZoom()) return;
    event.preventDefault();
    zoomAt(active.zoom * Math.exp(-event.deltaY * 0.006), event.clientX, event.clientY);
  }, { passive: false });
  stage.addEventListener("gesturestart", event => {
    event.preventDefault();
    gestureStartZoom = active.zoom;
  }, { passive: false });
  stage.addEventListener("gesturechange", event => {
    event.preventDefault();
    zoomAt(gestureStartZoom * event.scale, event.clientX, event.clientY);
  }, { passive: false });
  document.addEventListener("keydown", event => {
    if (!(event.metaKey || event.ctrlKey) || !canZoom()) return;
    if (!$(`#${id}`).classList.contains("active")) return;
    const zoomIn = ["Equal", "NumpadAdd"].includes(event.code) || event.key === "+";
    const zoomOut = ["Minus", "NumpadSubtract"].includes(event.code) || event.key === "-";
    if (!zoomIn && !zoomOut) return;
    event.preventDefault();
    zoomAtCenter(steppedImageZoom(active.zoom, zoomIn ? 1 : -1));
  });
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(layout).observe(stage);

  $(`#${id}AddTabButton`).onclick = create;
  setupCanvasTabBar({
    wrap,
    dataKey: "workspaceTabId",
    onSelect: select,
    onClose: close,
    onMove: move,
  });

  return {
    create,
    layout,
    renderTabs,
    has: content => tabs.some(tab => tab.content === content),
    zoom: () => active?.zoom ?? 1,
    resetZoom: () => { if (active) active.zoom = 1; },
  };
}
