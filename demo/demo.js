'use strict';
const get = id => document.getElementById(id);
const repos = {
  orbit: 'orbit-lab / skyline', summit: 'northpeak / atlas',
  layers: 'studio-kit / prism', seed: 'leaflet-lab / grove'
};
function examples() {return [
  ['a','orbit',284,lx("Improve icon contrast in dark mode","修复深色模式下的图标对比度"),lx("Review requested","请求你审查"),lx("3 min ago","3 分钟前"),'git-pull-request'],
  ['b','layers',128,lx("Add keyboard shortcuts to search","为搜索框添加键盘快捷键"),lx("Participating","你参与了讨论"),lx("12 min ago","12 分钟前"),'git-merge'],
  ['c','summit',96,lx("Blank offline map after zoom","离线地图在缩放后出现空白"),lx("Mentioned you","提到了你"),lx("26 min ago","26 分钟前"),'issue-reopened'],
  ['d','seed',52,lx("Plan the next documentation outline","讨论下一版的文档目录"),lx("Subscribed","你订阅了更新"),lx("43 min ago","43 分钟前"),'comment-discussion'],
  ['e','orbit',271,lx("Include dates in report filenames","导出报告时文件名缺少日期"),lx("Author","你创建的问题"),lx("1 hour ago","1 小时前"),'issue-closed'],
  ['f','layers',132,lx("Document table accessibility","补充表格组件的无障碍说明"),lx("Assigned to you","分配给你"),lx("2 hours ago","2 小时前"),'issue-opened'],
  ['g','seed',47,lx("Refresh the Chinese quick start","更新中文快速入门示例"),lx("Participating","你参与了讨论"),lx("3 hours ago","3 小时前"),'git-merge'],
  ['h','summit',101,lx("Add a scale unit switch to the map","增加地图比例尺的单位切换"),lx("Review requested","请求你审查"),lx("5 hours ago","5 小时前"),'git-pull-request']
]}
function incoming() {return [
  ['i','seed',54,lx("Let people skip the introduction","增加新手引导的跳过选项"),lx("Mentioned you","提到了你"),lx("Just now","刚刚"),'issue-opened'],
  ['j','orbit',281,lx("Adjust button spacing on small screens","修正移动端按钮间距"),lx("Participating","你参与了讨论"),lx("Just now","刚刚"),'git-merge']
]}
function older() {return [
  ['k','layers',101,lx("Fix landscape grid alignment","移动端网格在横屏时错位"),lx("Assigned to you","分配给你"),lx("Yesterday","昨天"),'issue-opened'],
  ['l','orbit',219,lx("Remove the old export menu","移除旧版数据导出入口"),lx("Participating","你参与了讨论"),lx("Yesterday","昨天"),'git-pull-request-closed'],
  ['m','summit',88,lx("Keep the chosen bookmark order","收藏夹排序无法保存"),lx("Mentioned you","提到了你"),lx("Yesterday","昨天"),'issue-reopened']
]}
function reasons() {return {
  open:lx("The icon shows an open issue or pull request. Focus mode highlights it.","图标表示问题或拉取请求仍然开放。专注模式会突出这一行。"),
  reopened:lx("A distinct icon marks a reopened item. A normal open icon counts as open.","图标明确表示重新打开。若页面只显示普通开放图标，就按开放处理。"),
  merged:lx("This pull request has a merged icon. Focus mode hides this row temporarily.","拉取请求显示了合并图标。专注模式会暂时隐藏这一行。"),
  closed:lx("A closed icon marks this issue or pull request. Focus mode hides it temporarily.","问题或拉取请求显示了关闭图标。专注模式会暂时隐藏这一行。"),
  unknown:lx("The discussion icon shows no clear state. Unknown items stay visible by default.","本条为讨论，图标没有给出可判定的状态。筛选时默认保留，以免漏看。")
}}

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
  add(details,'p',reasons()[state]);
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
  get('current').textContent = mode==='all' ? lx("All notifications","全部通知") : InboxFilters.names[mode];
  get('empty').hidden = shown>0;
  get('tip-title').textContent = mode==='all' ? lx("Where should I start?","先看哪些通知？") : lx("Why these results?","为什么看到这些？");
  get('tip-text').textContent = mode==='all'
    ? lx("Choose Focus mode to highlight ","点“专注模式”突出 ")+counts.focus+lx(" open or reopened notifications. Expand any row to see how it was classified."," 条开放或重新打开的通知。展开任一示例，查看判断依据。")
    : mode==='unknown' ? lx("Unrecognized icons count as unknown. Titles are never used to guess a status.","图标无法确定状态时归为未知。没有证据时不会根据标题猜测。")
    : (mode==='focus' ? lx("A green line marks open and reopened items. ","绿色竖线标出开放和重新打开的通知。") : lx("Showing items marked “","已按图标筛出“")+InboxFilters.names[mode]+lx('”. ','”。'))+
       (get('keep').checked ? lx("Unknowns are included by default. Clear the checkbox to hide them.","未知项默认保留，取消勾选可暂时隐藏。") : lx("Unknowns hidden. Select the checkbox to include them.","已隐藏未知项，重新勾选可保留。"));
}
function load(number,keep=false) {
  page = number;
  if (!keep) filters.clear();
  get('list').replaceChildren();
  entries = (page===1 ? (added ? [...incoming(),...examples()] : examples()) : older()).map(makeExample);
  get('number').textContent = page;
  get('prev').disabled = page===1;
  get('next').disabled = page===2;
  get('append').disabled = added || page===2;
  refresh();
}

get('append').addEventListener('click',()=>{
  const newRows = incoming().map(makeExample);
  get('list').prepend(...newRows.map(([row])=>row));
  entries.unshift(...newRows);
  added = true;
  get('append').disabled = true;
  refresh();
  get('status').textContent += lx(" · Added 2 and applied the current filter"," · 新增 2 条，已按当前条件筛选");
});
get('restart').addEventListener('click',()=>{ added = false; load(1); });
get('next').addEventListener('click',()=>load(2));
get('prev').addEventListener('click',()=>load(1));
const dialog = document.querySelector('dialog');
get('install').addEventListener('click',()=>dialog.showModal());
for (const id of ['close','back']) get(id).addEventListener('click',()=>dialog.close());
lxInstall(()=>{
  const open=new Set(entries.filter(([row])=>row.querySelector('details').open).map(([row])=>row.id));
  load(page,true);
  for (const [row] of entries) if(open.has(row.id))row.querySelector('details').open=true;
});
load(1);
