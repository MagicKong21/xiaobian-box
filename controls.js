// 公共控件外观：把原生下拉菜单和文件选择框换成统一样式（样式在 styles.css 的「公共控件」一节）。
// 原生 select / input 仍留在页面里负责取值和触发 change，其他代码照常读写它们。

const CSELECT_MAX_HEIGHT = 300;
let closeActiveSelect = null;

// 其他代码直接写 select.value 时不会触发事件，这里拦截一下以便同步外观。
function watchSelectValue(select, sync) {
  select.addEventListener("change", sync);
  const native = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value");
  Object.defineProperty(select, "value", {
    configurable: true,
    get() { return native.get.call(this); },
    set(value) { native.set.call(this, value); sync(); },
  });
}

function chooseSelectValue(select, value) {
  if (select.value === value) return;
  select.value = value;
  select.dispatchEvent(new Event("input", { bubbles: true }));
  select.dispatchEvent(new Event("change", { bubbles: true }));
}

// 图标按钮组：代替下拉菜单，直接点选。取值仍存在隐藏的 select 里，
// data-tiles-for 指向它的 id，data-tiles-value 的元素显示当前选项名称。
function enhanceOptionTiles(group) {
  const select = document.getElementById(group.dataset.tilesFor);
  const tiles = Array.from(group.querySelectorAll("[data-value]"));
  const output = document.querySelector(`[data-tiles-value="${select.id}"]`);
  const sync = () => {
    tiles.forEach(tile => {
      const selected = tile.dataset.value === select.value;
      tile.classList.toggle("active", selected);
      tile.setAttribute("aria-pressed", String(selected));
    });
    if (output) output.textContent = select.selectedOptions[0]?.textContent.trim() || "";
  };
  tiles.forEach(tile => {
    const name = Array.from(select.options).find(option => option.value === tile.dataset.value)?.textContent.trim();
    tile.title = name;
    tile.setAttribute("aria-label", name);
  });
  group.addEventListener("click", event => {
    const tile = event.target.closest("[data-value]");
    if (tile) chooseSelectValue(select, tile.dataset.value);
  });
  watchSelectValue(select, sync);
  sync();
}

function enhanceSelect(select) {
  const wrap = document.createElement("div");
  wrap.className = "cselect";
  select.before(wrap);

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "cselect-trigger";
  trigger.innerHTML = '<span class="cselect-value"></span><svg class="cselect-caret" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 5.5l4.5 5 4.5-5"/></svg>';
  trigger.setAttribute("aria-haspopup", "listbox");
  trigger.setAttribute("aria-expanded", "false");
  const valueLabel = trigger.querySelector(".cselect-value");
  const caption = select.closest("label")?.textContent.replace(select.textContent, "").trim() || "选项";

  select.classList.add("cselect-native");
  select.tabIndex = -1;
  select.setAttribute("aria-hidden", "true");
  wrap.append(select, trigger);

  // 菜单挂在 body 上，避免被可滚动的参数面板裁掉。
  const menu = document.createElement("div");
  menu.className = "cselect-menu";
  menu.setAttribute("role", "listbox");
  menu.hidden = true;
  document.body.append(menu);

  let items = [];
  let active = -1;

  const sync = () => {
    const text = select.selectedOptions[0]?.textContent.trim() || "";
    valueLabel.textContent = text;
    trigger.title = text;
    trigger.disabled = select.disabled;
    trigger.setAttribute("aria-label", `${caption}：${text}`);
  };
  const setActive = index => {
    items[active]?.element.classList.remove("is-active");
    active = index;
    items[active]?.element.classList.add("is-active");
    items[active]?.element.scrollIntoView({ block: "nearest" });
  };
  const move = step => {
    if (!items.some(item => !item.option.disabled)) return;
    let index = active;
    do index = (index + step + items.length) % items.length;
    while (items[index].option.disabled);
    setActive(index);
  };
  const close = () => {
    if (menu.hidden) return;
    menu.hidden = true;
    wrap.classList.remove("open");
    trigger.setAttribute("aria-expanded", "false");
    if (closeActiveSelect === close) closeActiveSelect = null;
  };
  const pick = option => {
    close();
    trigger.focus();
    if (option.disabled || option.selected) return;
    select.value = option.value;
    select.dispatchEvent(new Event("input", { bubbles: true }));
    select.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const addOption = option => {
    const element = document.createElement("div");
    element.className = "cselect-option";
    element.setAttribute("role", "option");
    element.setAttribute("aria-selected", String(option.selected));
    element.setAttribute("aria-disabled", String(option.disabled));
    element.textContent = option.textContent.trim();
    element.title = element.textContent;
    const index = items.length;
    element.onpointerdown = event => event.preventDefault();
    element.onpointermove = () => { if (active !== index && !option.disabled) setActive(index); };
    element.onclick = () => { if (!option.disabled) pick(option); };
    items.push({ option, element });
    menu.append(element);
  };
  const open = () => {
    closeActiveSelect?.();
    menu.replaceChildren();
    items = [];
    active = -1;
    Array.from(select.children).forEach(child => {
      if (child.tagName !== "OPTGROUP") {
        addOption(child);
        return;
      }
      const title = document.createElement("div");
      title.className = "cselect-group";
      title.textContent = child.label;
      menu.append(title);
      Array.from(child.children).forEach(addOption);
    });
    menu.hidden = false;
    wrap.classList.add("open");
    trigger.setAttribute("aria-expanded", "true");
    closeActiveSelect = close;

    // 默认向下展开；下方放不下且上方更宽裕时改为向上。
    const rect = trigger.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom - 14;
    const above = rect.top - 14;
    const wanted = Math.min(CSELECT_MAX_HEIGHT, menu.scrollHeight + 2);
    const upward = below < wanted && above > below;
    menu.style.left = `${rect.left}px`;
    menu.style.width = `${rect.width}px`;
    menu.style.maxHeight = `${Math.max(80, Math.min(CSELECT_MAX_HEIGHT, upward ? above : below))}px`;
    menu.style.top = upward ? "auto" : `${rect.bottom + 6}px`;
    menu.style.bottom = upward ? `${window.innerHeight - rect.top + 6}px` : "auto";
    setActive(items.findIndex(item => item.option.selected));
  };

  trigger.onclick = () => { if (menu.hidden) open(); else close(); };
  trigger.onkeydown = event => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const isOpen = !menu.hidden;
    if (event.key === "Tab") {
      close();
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (isOpen) move(event.key === "ArrowDown" ? 1 : -1);
      else open();
    } else if (event.key === "Enter" || event.key === " ") {
      if (isOpen && items[active]) pick(items[active].option);
      else open();
    } else if (event.key === "Escape" && isOpen) close();
    else return;
    // 不让这些按键继续触发画布的全局快捷键。
    event.preventDefault();
    event.stopPropagation();
  };
  document.addEventListener("pointerdown", event => {
    if (!wrap.contains(event.target) && !menu.contains(event.target)) close();
  }, true);
  document.addEventListener("scroll", event => {
    if (!menu.contains(event.target)) close();
  }, true);
  window.addEventListener("resize", close);

  // 点击字段标题时浏览器会聚焦原生 select，转交给看得见的按钮。
  select.addEventListener("focus", () => trigger.focus());
  new MutationObserver(sync).observe(select, { subtree: true, childList: true, attributes: true, attributeFilter: ["disabled", "label"] });
  watchSelectValue(select, sync);
  sync();
}

function setFileBoxName(input, name) {
  const label = input.closest(".file-box")?.querySelector(".file-box-name");
  if (!label) return;
  label.textContent = name || "未选择文件";
  label.classList.toggle("is-empty", !name);
  input.title = name || "选择文件";
}

function enhanceFileInput(input) {
  const box = document.createElement("div");
  box.className = "file-box";
  input.before(box);
  const button = document.createElement("span");
  button.className = "file-box-button";
  button.textContent = "选择文件";
  const name = document.createElement("span");
  name.className = "file-box-name";
  // 透明的原生控件盖在最上层，点击、拖入文件和键盘操作都照旧。
  box.append(input, button, name);
  input.addEventListener("change", () => {
    if (input.files[0]) setFileBoxName(input, input.files[0].name);
  });
  setFileBoxName(input, "");
}

document.querySelectorAll("select:not([hidden])").forEach(enhanceSelect);
document.querySelectorAll("[data-tiles-for]").forEach(enhanceOptionTiles);
document.querySelectorAll('input[type="file"]:not([hidden])').forEach(input => {
  // 「导入图片」这类图标按钮自带外观，不套文件框。
  if (!input.closest(".annotation-import")) enhanceFileInput(input);
});
