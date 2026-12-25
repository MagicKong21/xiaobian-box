// 「美化 / 标注」与拼贴墙共用的素材库：卡片外观、点选多选、拖动排序、批量删除。
// 两个模块只提供数据和各自的处理函数，操作手感保证一致。
//
// 点选规则与 macOS 相同：单击只选一项；按住 Command（或 Ctrl）逐项加选、减选；
// 按住 Shift 选中从上次点的那一项到这一项的连续范围，两键同按则并入已有选择。

function createMaterialCard({ unused, previewUrl, label }) {
  const card = document.createElement("div");
  card.className = `bg-material-card${unused ? " is-unused" : ""}`;
  card.setAttribute("aria-label", `选择素材 ${label}${unused ? "（未使用）" : ""}`);
  const preview = document.createElement("div");
  preview.className = "bg-material-preview";
  const img = document.createElement("img");
  img.src = previewUrl;
  img.alt = "";
  img.draggable = false;
  preview.appendChild(img);
  card.appendChild(preview);
  if (unused) {
    const badge = document.createElement("span");
    badge.className = "bg-material-unused-badge";
    badge.textContent = "未使用";
    card.appendChild(badge);
  }
  return card;
}

function createAnnotationCard({ type, color, label }) {
  const card = document.createElement("div");
  card.className = "bg-annotation-card";
  card.setAttribute("aria-label", `选择标注 ${label}`);
  const icon = document.createElement("span");
  icon.className = `tool-symbol tool-symbol-${type}`;
  // 白色标注在白底卡片上看不见，改用默认文字色。
  icon.style.color = /^#fff(fff)?$/i.test(color) ? "" : color;
  const name = document.createElement("span");
  name.className = "bg-annotation-card-label";
  name.textContent = label;
  card.append(icon, name);
  return card;
}

function createMaterialLibrary({
  list,                        // 放卡片的容器
  rows,                        // 返回要显示的卡片，从上到下：{ key, selected, label, previewUrl | type }
  select,                      // 选中这些 key（空数组为取消选择）
  activate = key => select([key]),   // 不带修饰键的单击
  remove,                      // 从素材库删除这些 key
  reorder,                     // (排序后的全部 key, 被移动的 key)
  menu,                        // 右键卡片
  leave = () => {},            // 点到素材库以外的地方
  isAvailable,                 // 当前能否响应键盘操作
  ownsSelectAll = false,       // 没点过素材库时，⌘A 是否也归它管
}) {
  const pane = list.closest(".bg-material-pane");
  let signature = "";
  let anchor = null;
  let drag = null;
  let suppressClick = false;
  let focused = false;

  const allKeys = () => rows().map(row => row.key);
  const selectedKeys = () => rows().filter(row => row.selected).map(row => row.key);
  const cardOf = target => target.closest?.("[data-bg-stack-key]");

  const render = () => {
    const current = rows();
    // 拖动画布内容时会高频调用；内容没变就不重建，避免图片闪烁和点击丢失。
    const next = JSON.stringify(current);
    if (next === signature) return;
    signature = next;
    const scrollTop = pane.scrollTop;
    list.textContent = "";
    current.forEach(row => {
      const card = row.type ? createAnnotationCard(row) : createMaterialCard(row);
      card.dataset.bgStackKey = row.key;
      card.classList.toggle("active", row.selected);
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-pressed", String(row.selected));
      list.appendChild(card);
    });
    pane.scrollTop = scrollTop;
  };

  const clickCard = (key, event) => {
    const additive = event.metaKey || event.ctrlKey;
    const selected = selectedKeys();
    if (event.shiftKey) {
      const order = allKeys();
      const start = selected.includes(anchor) ? anchor : (selected[0] ?? key);
      anchor = start;
      const [from, to] = [order.indexOf(start), order.indexOf(key)].sort((a, b) => a - b);
      const range = order.slice(from, to + 1);
      select(order.filter(item => range.includes(item) || (additive && selected.includes(item))));
      return;
    }
    anchor = key;
    if (!additive) activate(key);
    else if (selected.includes(key)) select(selected.filter(item => item !== key));
    else select(allKeys().filter(item => item === key || selected.includes(item)));
  };

  pane.addEventListener("click", event => {
    if (suppressClick) {
      suppressClick = false;
      event.preventDefault();
      return;
    }
    const card = cardOf(event.target);
    if (card) clickCard(card.dataset.bgStackKey, event);
    // 点空白处取消选择。
    else if (!event.target.closest("button") && selectedKeys().length) select([]);
  });
  list.addEventListener("contextmenu", event => {
    const card = cardOf(event.target);
    if (!card) return;
    event.preventDefault();
    menu(card.dataset.bgStackKey, event);
  });
  list.addEventListener("dragstart", event => event.preventDefault());

  // —— 拖动排序：拖的是已选中的卡片时，整组一起移动 ——
  list.addEventListener("pointerdown", event => {
    const card = cardOf(event.target);
    if (event.button !== 0 || !card) return;
    const rect = card.getBoundingClientRect();
    drag = {
      pointerId: event.pointerId,
      key: card.dataset.bgStackKey,
      card,
      startX: event.clientX,
      startY: event.clientY,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
      width: rect.width,
      height: rect.height,
      moved: null,
      beforeKey: null,
      placeholder: null,
    };
  });
  const startDrag = () => {
    const selected = selectedKeys();
    drag.moved = selected.includes(drag.key) ? selected : [drag.key];
    // 按下后列表可能重建过，以当前的卡片为准。
    const cards = $$("[data-bg-stack-key]", list);
    drag.card = cards.find(card => card.dataset.bgStackKey === drag.key) || drag.card;
    drag.placeholder = document.createElement("div");
    drag.placeholder.className = "bg-material-drop-slot";
    drag.placeholder.setAttribute("aria-hidden", "true");
    cards.filter(card => drag.moved.includes(card.dataset.bgStackKey)).forEach(card => card.remove());
    document.body.appendChild(drag.card);
    drag.card.classList.add("is-dragging");
    drag.card.style.width = `${drag.width}px`;
    drag.card.style.height = `${drag.height}px`;
    if (drag.moved.length > 1) {
      const count = document.createElement("span");
      count.className = "bg-material-drag-count";
      count.textContent = String(drag.moved.length);
      drag.card.appendChild(count);
    }
    document.body.classList.add("is-dragging-bg-material");
  };
  const moveDrag = event => {
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (!drag.moved) {
      if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 6) return;
      startDrag();
    }
    drag.card.style.left = `${event.clientX - drag.offsetX}px`;
    drag.card.style.top = `${event.clientY - drag.offsetY}px`;
    const before = $$("[data-bg-stack-key]", list).find(card => {
      const rect = card.getBoundingClientRect();
      return event.clientY < rect.top + rect.height / 2;
    });
    list.insertBefore(drag.placeholder, before || null);
    drag.beforeKey = before?.dataset.bgStackKey ?? null;
  };
  const endDrag = (event, cancelled) => {
    if (!drag || drag.pointerId !== event.pointerId) return;
    const { moved, card, placeholder, beforeKey } = drag;
    drag = null;
    if (!moved) return;
    suppressClick = true;
    window.setTimeout(() => { suppressClick = false; }, 80);
    card.remove();
    placeholder.remove();
    document.body.classList.remove("is-dragging-bg-material");
    // 被拖的卡片已从列表移除，强制重建一次。
    signature = "";
    const order = allKeys();
    const next = order.filter(key => !moved.includes(key));
    const position = beforeKey === null ? next.length : next.indexOf(beforeKey);
    next.splice(position, 0, ...order.filter(key => moved.includes(key)));
    if (!cancelled && next.join() !== order.join()) reorder(next, moved);
    render();
  };
  window.addEventListener("pointermove", moveDrag, true);
  window.addEventListener("pointerup", event => endDrag(event, false), true);
  window.addEventListener("pointercancel", event => endDrag(event, true), true);

  // —— 键盘：最后点的是素材库时，Delete 删素材、⌘A 全选素材 ——
  document.addEventListener("pointerdown", event => {
    if (event.target.closest?.(".blue-bg-context-menu")) return;
    const wasFocused = focused;
    focused = pane.contains(event.target);
    if (wasFocused && !focused) leave();
  }, true);
  document.addEventListener("keydown", event => {
    if (!isAvailable() || drag?.moved) return;
    if (event.target?.matches?.(
      'textarea, select, [contenteditable="true"], input:not([type="file"]):not([type="button"]):not([type="checkbox"])'
    )) return;
    const command = event.metaKey || event.ctrlKey;
    const selectAll = command && !event.shiftKey && !event.altKey && event.key.toLowerCase() === "a";
    if (!focused && !(ownsSelectAll && selectAll)) return;
    if (selectAll) {
      const keys = allKeys();
      if (!keys.length) return;
      focused = true;
      select(keys);
    } else if (!command && (event.key === "Delete" || event.key === "Backspace")) {
      const keys = selectedKeys();
      if (!keys.length) return;
      remove(keys);
    } else {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
  }, true);

  return { render, selectedKeys };
}
