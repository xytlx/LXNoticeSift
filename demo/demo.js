'use strict';
const get = id => document.getElementById(id);
const repos = {
  orbit: 'orbit-lab / skyline', summit: 'northpeak / atlas',
  layers: 'studio-kit / prism', seed: 'leaflet-lab / grove'
};
const examples = [
  ['a','orbit',284,'修复深色模式下的图标对比度','请求你审查','3 分钟前','git-pull-request'],
  ['b','layers',128,'为搜索框添加键盘快捷键','你参与了讨论','12 分钟前','git-merge'],
  ['c','summit',96,'离线地图在缩放后出现空白','提到了你','26 分钟前','issue-reopened'],
  ['d','seed',52,'讨论下一版的文档目录','你订阅了更新','43 分钟前','comment-discussion'],
  ['e','orbit',271,'导出报告时文件名缺少日期','你创建的问题','1 小时前','issue-closed'],
  ['f','layers',132,'补充表格组件的无障碍说明','分配给你','2 小时前','issue-opened'],
  ['g','seed',47,'更新中文快速入门示例','你参与了讨论','3 小时前','git-merge'],
  ['h','summit',101,'增加地图比例尺的单位切换','请求你审查','5 小时前','git-pull-request']
];
const incoming = [
  ['i','seed',54,'增加新手引导的跳过选项','提到了你','刚刚','issue-opened'],
  ['j','orbit',281,'修正移动端按钮间距','你参与了讨论','刚刚','git-merge']
];
const older = [
  ['k','layers',101,'移动端网格在横屏时错位','分配给你','昨天','issue-opened'],
  ['l','orbit',219,'移除旧版数据导出入口','你参与了讨论','昨天','git-pull-request-closed'],
  ['m','summit',88,'收藏夹排序无法保存','提到了你','昨天','issue-reopened']
];
const reasons = {
  open:'图标表示问题或拉取请求仍然开放。专注模式会突出这一行。',
  reopened:'图标明确表示重新打开。若页面只显示普通开放图标，就按开放处理。',
  merged:'拉取请求显示了合并图标。专注模式会暂时隐藏这一行。',
  closed:'问题或拉取请求显示了关闭图标。专注模式会暂时隐藏这一行。',
  unknown:'本条为讨论，图标没有给出可判定的状态。筛选时默认保留，以免漏看。'
};

function add(parent,tag,text,cls) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (cls) el.className = cls;
  parent.append(el);
  return el;
}
function symbol(id) {
  const ns = 'http://www.w3.org/2000/svg';
  const el = document.createElementNS(ns,'svg');
  el.setAttribute('aria-hidden','true');
  const use = document.createElementNS(ns,'use');
  use.setAttribute('href','#'+id);
  el.append(use);
  return el;
}
function makeExample([id,repo,no,title,reason,time,token]) {
  const row = add(get('list'),'li','','notifications-list-item');
  row.id = id;
  const details = add(row,'details');
  const summary = add(details,'summary','','notification-list-item-link');
  add(summary,'span','', 'avatar '+repo).append(symbol(repo));
  const body = add(summary,'span','','body');
  add(body,'strong',title);
  const meta = add(body,'span','','meta');
  add(meta,'span',repos[repo]+' #'+no);
  add(meta,'span',reason);
  const state = InboxRules.classify(['octicon-'+token]);
  const chip = add(summary,'span',InboxFilters.names[state],'chip '+state);
  const svg = InboxFilters.icon(state);
  svg.classList.add('octicon','octicon-'+token);
  chip.prepend(svg);
  add(summary,'span',time,'time');
  summary.append(symbol('down'));
  add(details,'p',reasons[state]);
  return [row,InboxFilters.identify(row)];
}

let page = 1, added = false, entries = [];
get('logo').append(InboxFilters.icon('logo'));
get('undo').prepend(InboxFilters.icon('undo'));
const filters = InboxFilters.create({
  modes:get('modes'), keep:get('keep'), undo:get('undo'), reset:get('reset'), status:get('status')
},refresh);

function refresh() {
  const {mode,shown,counts} = filters.update(entries);
  get('current').textContent = mode==='all' ? '全部通知' : InboxFilters.names[mode];
  get('empty').hidden = shown>0;
  get('tip-title').textContent = mode==='all' ? '先看哪些通知？' : '为什么看到这些？';
  get('tip-text').textContent = mode==='all'
    ? '点“专注模式”突出 '+counts.focus+' 条开放或重新打开的通知。展开任一示例，查看判断依据。'
    : mode==='unknown' ? '图标无法确定状态时归为未知。没有证据时不会根据标题猜测。'
    : (mode==='focus' ? '绿色竖线标出开放和重新打开的通知。' : '已按图标筛出“'+InboxFilters.names[mode]+'”。')+
       (get('keep').checked ? '未知项默认保留，取消勾选可暂时隐藏。' : '已隐藏未知项，重新勾选可保留。');
}
function load(number) {
  page = number;
  filters.clear();
  get('list').replaceChildren();
  entries = (page===1 ? (added ? [...incoming,...examples] : examples) : older).map(makeExample);
  get('number').textContent = page;
  get('prev').disabled = page===1;
  get('next').disabled = page===2;
  get('append').disabled = added || page===2;
  refresh();
}

get('append').addEventListener('click',()=>{
  const newRows = incoming.map(makeExample);
  get('list').prepend(...newRows.map(([row])=>row));
  entries.unshift(...newRows);
  added = true;
  get('append').disabled = true;
  refresh();
  get('status').textContent += ' · 新增 2 条，已按当前条件筛选';
});
get('restart').addEventListener('click',()=>{ added = false; load(1); });
get('next').addEventListener('click',()=>load(2));
get('prev').addEventListener('click',()=>load(1));
const dialog = document.querySelector('dialog');
get('install').addEventListener('click',()=>dialog.showModal());
for (const id of ['close','back']) get(id).addEventListener('click',()=>dialog.close());
load(1);
