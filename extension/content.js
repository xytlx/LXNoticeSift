'use strict';

(() => {
  if (location.origin !== 'https://github.com') return;

  const rowSelector = '.notifications-list-item';
  const marker = '[data-lxnoticesift-row]';
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(`
    html:has(#lxnoticesift-panel) .notifications-list-item[data-lxnoticesift-row="hidden"] {display:none!important}
    html:has(#lxnoticesift-panel) .notifications-list-item[data-lxnoticesift-row="priority"] {
      box-shadow:inset 4px 0 #14a78b!important;
    }
  `);

  function makePanel() {
    const host = document.createElement('div');
    host.id = 'lxnoticesift-panel';
    host.lang = lx('en','zh-CN');
    host.setAttribute('data-turbo-temporary','');
    const root = host.attachShadow({mode:'open'});
    const css = new CSSStyleSheet();
    css.replaceSync(`
      :host { all:initial; display:block; min-width:0; width:100%; grid-column:1/-1; margin:12px 0;
        color-scheme:light dark; font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft YaHei",sans-serif;
        --bg:#fff;--ink:#182c36;--dim:#455769;--line:#d1d9e0;--pale:#e4f7f3;--teal:#06636a;--on:#065e51 }
      :host([data-dark]) {--bg:#161b22;--ink:#f0f6fc;--dim:#b3c1cc;--line:#424d58;--pale:#173d3b;--teal:#63e1c9;--on:#a6f6e7}
      section { background:var(--bg); color:var(--ink); border:1px solid var(--line); border-radius:10px; padding:10px 14px }
      div,b,label,button { display:flex; flex-wrap:wrap; align-items:center; gap:6px }
      div { gap:4px 8px }
      div+div { margin-top:6px }
      b { font:700 17px/1.5 system-ui; letter-spacing:-.5px }
      b svg { width:22px;height:22px; color:var(--teal) }
      button { padding:5px 9px; color:var(--ink); background:none; border:1px solid transparent; border-radius:7px;
        min-height:36px; font:inherit; justify-content:center; cursor:pointer; transition:background .15s }
      button:not(:disabled):hover { border-color:var(--teal) }
      button[aria-pressed=true] { background:var(--pale); color:var(--on); font-weight:bold; border-color:var(--teal) }
      span { font-variant-numeric:tabular-nums; font-size:13px }
      button:disabled { opacity:.58; cursor:default }
      button:focus-visible,input:focus-visible { outline:3px solid var(--teal); outline-offset:2px }
      button[data-mode=focus],div:first-child button:last-child { color:var(--teal); font-weight:bold }
      small,p,label { color:var(--dim); font-size:13px; margin:0 }
      small { margin-right:auto }
      label { margin-left:auto; min-height:32px; cursor:pointer }
      input { width:16px; height:16px; margin:0; accent-color:#08766a }
      [role=status] { overflow-wrap:anywhere }
      .languages { border-radius:8px; border:1px solid var(--line); padding:2px; gap:2px; margin:0 }
      .languages button { font-size:13px; min-height:32px; border-radius:6px; padding:3px 8px }
      section { border-radius:13px; box-shadow:0 2px 6px #1a334309; border-top:3px solid var(--teal) }
      button[aria-pressed=true] { border-color:transparent; box-shadow:inset 0 0 0 1px var(--teal) }
      @media (pointer:coarse) {button,label { min-height:44px }}
      @media (prefers-reduced-motion:reduce) {button {transition:none}}
    `);
    root.adoptedStyleSheets = [css];
    function add(parent, tag, text = '') {
      const el = document.createElement(tag);
      if (tag === 'button') el.type = 'button';
      if (text) el.textContent = text;
      parent.append(el);
      return el;
    }
    const region = add(root,'section');
    region.setAttribute('aria-label',lx("LXNoticeSift notification filters","LXNoticeSift 通知筛选"));
    const top = add(region,'div');
    add(top,'b','LXNoticeSift').prepend(InboxFilters.icon('logo'));
    const hint=add(top,'small',lx("Local · Focus highlights open and reopened items","本地只读 · 专注模式突出开放和重新打开的通知"));
    const undo = add(top,'button',lx("Undo","撤销"));
    undo.prepend(InboxFilters.icon('undo'));
    const reset = add(top,'button',lx("Restore all","恢复全部"));
    const modes = add(region,'div');
    const bottom = add(region,'div');
    const status = add(bottom,'p');
    status.setAttribute('role','status');
    const label = add(bottom,'label');
    const keep = add(label,'input');
    keep.type = 'checkbox';
    label.append(lx("Keep unknowns","同时保留未知"));
    const languages = add(top,'div');
    languages.className='languages';
    languages.setAttribute('role','group');
    const english=add(languages,'button','English');
    english.lang='en';
    const chinese=add(languages,'button','简体中文');
    chinese.lang='zh-CN';
    english.onclick=()=>chooseLanguage('en');
    chinese.onclick=()=>chooseLanguage('zh-CN');
    function relabel(){
      host.lang=lx('en','zh-CN');
      languages.setAttribute('aria-label',lx('Language','语言'));
      english.setAttribute('aria-pressed',String(lxEnglish));
      chinese.setAttribute('aria-pressed',String(!lxEnglish));
      region.setAttribute('aria-label',lx('LXNoticeSift notification filters','LXNoticeSift 通知筛选'));
      hint.textContent=lx('Local · Focus highlights open and reopened items','本地只读 · 专注模式突出开放和重新打开的通知');
      undo.lastChild.data=lx('Undo','撤销');
      reset.textContent=lx('Restore all','恢复全部');
      label.lastChild.data=lx('Keep unknowns','同时保留未知');
    }
    relabel();
    return {host, relabel, filters:InboxFilters.create({modes,keep,undo,reset,status},schedule)};
  }

  let panel, frame = 0, route = '', marked = new Set();
  const observer = new MutationObserver(schedule);
  const appearance = matchMedia('(prefers-color-scheme: dark)');

  // Clean detached rows too, in case GitHub reuses or caches the same nodes.
  function release() {
    for (const el of marked) el.removeAttribute('data-lxnoticesift-row');
    marked.clear();
    for (const el of document.querySelectorAll(marker)) el.removeAttribute('data-lxnoticesift-row');
  }

  function unmount() {
    cancelAnimationFrame(frame);
    frame = 0;
    observer.disconnect();
    if (!panel) return;
    release();
    panel.host.remove();
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter(s=>s!==sheet);
    panel = undefined;
    route = '';
  }

  function place(rows) {
    const {host} = panel;
    const main = document.querySelector('main, [role="main"]') || document.body;
    const first = rows[0];
    const near = first?.closest('.js-notifications-list') ||
      first?.closest('.js-notifications-group') || first?.closest('ul,ol') ||
      document.querySelector('.js-notifications-list, .js-notifications-blankslate');
    if (near && near !== main && main.contains(near)) {
      if (near.previousElementSibling !== host) near.before(host);
    } else if (main.firstElementChild !== host) main.prepend(host);
    const mode = document.documentElement.dataset.colorMode;
    host.toggleAttribute('data-dark',mode === 'dark' || (mode !== 'light' && appearance.matches));
  }

  function scan() {
    frame = 0;
    if (!InboxRules.inbox(location.pathname)) return unmount();
    if (!panel || !document.body) return;
    // Temporarily disable our own hiding while reading GitHub's visibility.
    // All reads precede writes and the sheet is restored before the next paint.
    sheet.disabled = true;
    try {
      const rows = [...document.querySelectorAll(rowSelector)].filter(InboxFilters.visible);
      place(rows);
      const orphans = [...document.querySelectorAll('.notification-list-item-link, .js-notification-bulk-action-check-item')]
        .some(el=>!el.closest(rowSelector) && InboxFilters.visible(el));
      const malformed = rows.some(row=>row.querySelector(rowSelector) || !row.querySelector('.notification-list-item-link'));
      const checked = document.querySelector('.notifications-list-item input[type=checkbox]:checked, .js-notifications-mark-all-prompt:checked');
      let warning = '';
      if (orphans || malformed) warning = lx("The page changed. Filtering paused and rows restored. Refresh the page.","通知结构有变化，已暂停筛选并恢复原样。请刷新页面。");
      else if (!rows.length) warning = document.querySelector('.js-notifications-blankslate')
        ? lx("No notifications on this page.","本页暂无通知。") : lx("No supported list found. It may be loading or the page may have changed. All rows retained.","未识别到通知列表。可能还在加载或页面结构已变，已保留原样。");
      else if (checked) warning = lx("Selected GitHub rows detected. Filters cleared. Deselect them to resume.","检测到 GitHub 已勾选通知，已恢复原样。取消勾选后可重新筛选。");

      const entries = warning ? [] : rows.map(el=>[el,InboxFilters.identify(el)]);
      if (!warning && !entries.some(([,s])=>s!=='unknown')) {
        warning = lx("No recognizable status icons. All rows retained.","未识别到明确状态，已保留原样。可能全是未知类型或图标已变。");
      }
      const active = new Set(warning ? [] : entries.map(([el])=>el));
      for (const el of [...marked,...document.querySelectorAll(marker)]) {
        if (!active.has(el)) el.removeAttribute('data-lxnoticesift-row');
      }
      marked = active;
      panel.filters.update(entries,warning);
    } catch {
      release();
      panel.filters.update([],lx("Could not read the page. Rows restored. Try refreshing.","读取页面时出错，已恢复原样。请刷新后再试。"));
    } finally {
      sheet.disabled = false;
    }
  }

  function schedule() {
    if (panel && !frame) frame = requestAnimationFrame(scan);
  }
  let languageRevision=0, preferenceRead=false;
  function updateLanguage(value) {
    lxEnglish=value!=='zh-CN';
    panel?.relabel();
    schedule();
  }
  async function chooseLanguage(value) {
    languageRevision++;
    updateLanguage(value);
    try { await chrome.storage.local.set({language:value}) } catch { /* use this page only */ }
  }
  async function readLanguage() {
    if (preferenceRead) return;
    preferenceRead=true;
    const revision=languageRevision;
    try {
      chrome.storage.onChanged.addListener((changes,area)=>{
        if(area==='local' && changes.language) {
          languageRevision++;
          updateLanguage(changes.language.newValue);
        }
      });
      const {language}=await chrome.storage.local.get('language');
      if (languageRevision===revision) updateLanguage(language);
    } catch { /* The active controls still work if storage is unavailable. */ }
  }
  function navigate() {
    if (!InboxRules.inbox(location.pathname)) return unmount();
    const key = location.pathname + location.search;
    if (route !== key) {
      unmount();
      route = key;
      panel = makePanel();
      readLanguage();
      document.adoptedStyleSheets = [...document.adoptedStyleSheets,sheet];
      observer.observe(document.documentElement,{
        childList:true,subtree:true,attributes:true,
        attributeFilter:['class','style','hidden','checked','data-color-mode','open']
      });
    }
    schedule();
  }
  window.navigation?.addEventListener('currententrychange',navigate);
  for (const type of ['popstate','pageshow']) window.addEventListener(type,navigate);
  window.addEventListener('pagehide',unmount);
  for (const type of ['turbo:load','turbo:render','pjax:end']) document.addEventListener(type,navigate);
  document.addEventListener('turbo:before-cache',unmount);
  document.addEventListener('change',schedule,true);
  window.addEventListener('resize',schedule);
  appearance.addEventListener('change',schedule);
  navigate();
})();
