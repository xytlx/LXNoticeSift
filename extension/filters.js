'use strict';

const InboxFilters = (() => {
  const names = {
    get all(){return lx("All","全部")}, get focus(){return lx("Focus mode","专注模式")}, get open(){return lx("Open","开放")}, get reopened(){return lx("Reopened","重新打开")},
    get merged(){return lx("Merged","已合并")}, get closed(){return lx("Closed","已关闭")}, get unknown(){return lx("Unknown","未知")}
  };
  const paths = {
    all:'M3 13 6 5h12l3 8v6H3z M3 13h5l1.5 2h5l1.5-2h5',
    focus:'M3 9V5a2 2 0 0 1 2-2h4 M15 3h4a2 2 0 0 1 2 2v4 M21 15v4a2 2 0 0 1-2 2h-4 M9 21H5a2 2 0 0 1-2-2v-4 M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
    open:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M13.3 12a1.3 1.3 0 1 1-2.6 0 1.3 1.3 0 0 1 2.6 0',
    reopened:'M4 10a8 8 0 1 1 .7 7 M3 5v6h6 M13 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
    merged:'M8 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0 M8 19a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0 M21 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0 M5.5 8v8 M6 8q2 8 10 8',
    closed:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M8 12l3 3 5-6',
    unknown:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M9.5 9.5a2.6 2.6 0 1 1 4 2.2Q12 12.5 12 14 M12 17h.01',
    undo:'M4 4v7h7 M5 10a8 8 0 1 1 1 8',
    logo:'M3 14l3-9h8 M3 14v5h10 M3 14h5l1.4 1.8H11 M20 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0 M19 15l3 4'
  };

  function icon(name) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns,'svg');
    const path = document.createElementNS(ns,'path');
    for (const [key,value] of Object.entries({
      viewBox:'0 0 24 24', fill:'none', stroke:'currentColor', width:18, height:18,
      'aria-hidden':'true', 'stroke-width':2, 'stroke-linejoin':'round', 'stroke-linecap':'round'
    })) svg.setAttribute(key,value);
    path.setAttribute('d',paths[name]);
    svg.append(path);
    return svg;
  }

  // Only the visible icon in the notification's own link counts. Avoid reading
  // link destinations, row text, avatar metadata, or action controls.
  function visible(el) {
    return el.checkVisibility({checkOpacity:true, checkVisibilityCSS:true}) &&
      el.getClientRects().length > 0;
  }
  function identify(row) {
    const tokens = [];
    for (const svg of row.querySelectorAll('.notification-list-item-link svg')) {
      if (svg.closest('button, form, [role="menu"], [role="button"]')?.closest('.notifications-list-item')) continue;
      if (visible(svg) && svg.getBoundingClientRect().width && svg.getBoundingClientRect().height)
        tokens.push(...svg.classList);
    }
    return InboxRules.classify(tokens);
  }

  // No page data goes into history. Each action only records the previous view.
  function create({modes, keep, undo, reset, status}, refresh) {
    const initial = {mode:'all', keep:true};
    const history = [];
    let view = initial;
    const choices = new Map();

    function select(next) {
      if (next.mode === view.mode && next.keep === view.keep) return;
      history.push(view);
      if (history.length > 30) history.shift();
      view = next;
      refresh();
    }
    for (const [mode,name] of Object.entries(names)) {
      const button = document.createElement('button');
      const count = document.createElement('span');
      button.type = 'button';
      button.dataset.mode = mode;
      button.append(icon(mode),name,count);
      button.addEventListener('click',()=>select(mode === 'all' ? initial : {...view,mode}));
      modes.append(button);
      choices.set(mode,{button,count});
    }
    keep.addEventListener('change',()=>select({...view,keep:keep.checked}));
    undo.addEventListener('click',()=>{
      view = history.pop() || initial;
      refresh();
    });
    reset.addEventListener('click',()=>select(initial));

    function clear() {
      view = initial;
      history.length = 0;
    }

    function update(entries, warning = '') {
      if (warning) clear();
      const {mode, keep:include} = view;
      let shown = 0;
      const counts = {all:entries.length, focus:0, open:0, reopened:0, merged:0, closed:0, unknown:0};
      for (const [row, state] of entries) {
        counts[state]++;
        if (InboxRules.priority(state)) counts.focus++;
        const show = InboxRules.show(state,mode,include);
        const mark = !show ? 'hidden' : mode === 'focus' && InboxRules.priority(state) ? 'priority' : '';
        if (!mark) row.removeAttribute('data-lxnoticesift-row');
        else if (row.dataset.lxnoticesiftRow !== mark) row.dataset.lxnoticesiftRow = mark;
        if (show) shown++;
      }
      for (const [key,{button,count}] of choices) {
        if (button.childNodes[1].data !== names[key]) button.childNodes[1].data=names[key];
        button.setAttribute('aria-pressed',String(key === mode));
        count.textContent = String(counts[key]);
        button.disabled = !!warning;
      }
      undo.disabled = !history.length;
      reset.disabled = mode === 'all' && include;
      keep.checked = include;
      keep.disabled = !!warning || mode === 'all' || mode === 'unknown';
      const extra = include && !keep.disabled ? counts.unknown : 0;
      let message = lx("Total ","本页 ") + entries.length + lx(" · Showing "," 条，显示 ") + shown + lx(""," 条");
      if (extra) message += lx(" (including ","（含未知 ") + extra + lx(" unknown)"," 条）");
      if (!shown) message += lx(". Select Restore all for the full list.","。点“恢复全部”查看其他通知。");
      if (warning) message = warning;
      if (status.textContent !== message) status.textContent = message;
      return {mode, counts, shown, extra};
    }
    return {update, clear};
  }
  return {create, visible, identify, names, icon};
})();
