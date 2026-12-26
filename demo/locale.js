const lxKey='LXNoticeSift.language';
function firstLanguage() {
  try { return localStorage.getItem(lxKey)==='zh-CN'?'zh-CN':'en' } catch { return 'en' }
}
function rememberLanguage(code) {
  try { localStorage.setItem(lxKey,code) } catch { /* Storage is optional, including for local files. */ }
}
function updateSwitch(english) {
  document.documentElement.lang=english?'en':'zh-CN';
  document.getElementById('en').setAttribute('aria-pressed',String(english));
  document.getElementById('zh').setAttribute('aria-pressed',String(!english));
  document.querySelector('.lx-languages').setAttribute('aria-label',english?'Language':'语言');
}

// Bind only the initial page copy. User text, imported files and generated results are never traversed.
const lxPage={
  "LXNoticeSift · GitHub 通知筛选 | 离线试用": "LXNoticeSift · Notification filters",
  "GitHub 通知筛选": "GitHub notification filters",
  "本地只读": "Read only",
  "安装扩展": "Install extension",
  "通知收件箱": "Notification inbox",
  "离线试用": "Offline demo",
  "这里是虚构的 GitHub 通知。试试专注模式，筛选不会改变已读状态。": "Explore fictional notifications. Focus mode keeps your read status unchanged.",
  "模拟新通知": "Simulate new mail",
  "请允许浏览器运行本地 JavaScript，再刷新此文件。": "Enable JavaScript and reopen this local file.",
  "通知筛选": "Notification filters",
  "同时保留未知": "Keep unknowns",
  "先看哪些通知？": "Where should I start?",
  "示例通知": "Example notifications",
  "全部通知": "All notifications",
  "撤销": "Undo",
  "恢复全部": "Restore all",
  "这页没有匹配的通知。点“恢复全部”或切换示例页。": "Nothing matches on this page. Restore all or switch pages.",
  "第": "Page",
  "/ 2 页": "/ 2",
  "上一页": "Previous",
  "下一页": "Next",
  "重置示例": "Reset demo",
  "安装 LXNoticeSift 扩展": "Install LXNoticeSift",
  "关闭说明": "Close guide",
  "离线试用无需安装。在自己的 GitHub 通知页使用时，请在电脑上完成以下操作。": "You can try the demo offline. For your own GitHub notifications follow the steps on a desktop browser.",
  "解压扩展包": "Extract the extension",
  "找到同一版本的": "Locate this version of",
  "，右键选择“全部解压缩”。保留解压后的文件夹。": ", choose Extract All and keep the folder.",
  "打开扩展管理页": "Open your extensions page",
  "在浏览器地址栏输入下方对应地址并回车，打开“开发人员模式”或“开发者模式”。": "Type the address for your browser and turn on Developer mode.",
  "选择解压后的文件夹": "Select the extracted folder",
  "点击“加载解压缩的扩展”或“加载已解压的扩展程序”，选中能直接看到": "Choose Load unpacked. Select the directory containing",
  "的文件夹。": ".",
  "打开或刷新通知页": "Open or refresh your inbox",
  "在已登录的浏览器中前往": "In a signed-in browser open",
  "。看到列表上方的 LXNoticeSift 筛选栏就可以用了。": ". Look for the LXNoticeSift filter bar above your notifications.",
  "仅从可信来源加载。为支持站内切页，扩展可在 github.com 运行，只在通知页识别已加载的图标。移除时在扩展管理页点“删除”，再刷新通知页。": "Load only trusted extensions. Site access covers github.com for in-page navigation. Filtering uses loaded icons on notification pages. Remove the extension and reload the page to uninstall.",
  "返回试用": "Back to demo"
};
let lxEnglish=typeof document!=='undefined' && firstLanguage()==='en';
function lx(english,chinese) { return lxEnglish?english:chinese }
function lxInstall(onChange) {
  const setters=[];
  function bind(value,put) {
    const key=value.trim();
    if (!Object.hasOwn(lxPage,key)) return;
    const target=value.replace(key,()=>lxPage[key]);
    setters.push(()=>put(lx(target,value)));
  }
  const tree=document.createTreeWalker(document.documentElement,NodeFilter.SHOW_TEXT);
  let node;
  while ((node=tree.nextNode())) {
    const ref=node;
    if (!ref.parentElement.closest('svg,script,style,code,pre,textarea,[contenteditable],.lx-languages'))
      bind(ref.data,v=>ref.data=v);
  }
  for (const el of document.querySelectorAll('[title],[aria-label],[placeholder],[alt],[label],[aria-description],[data-tip],[data-title]')) {
    for(const key of ['title','aria-label','placeholder','alt','label','aria-description','data-tip','data-title']) {
      if (el.hasAttribute(key)) bind(el.getAttribute(key),v=>el.setAttribute(key,v));
    }
  }
  function apply() {
    updateSwitch(lxEnglish);
    for(const set of setters) set();
  }
  apply();
  for (const id of ['en','zh']) {
    document.getElementById(id).addEventListener('click',()=>{
      if (lxEnglish===(id==='en')) return;
      lxEnglish=id==='en';
      rememberLanguage(lx('en','zh-CN'));
      apply();
      onChange();
    });
  }
}
