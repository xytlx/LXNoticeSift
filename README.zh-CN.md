# LXNoticeSift · GitHub 消息筛选

**0.2.1**  在离线网页按 **Alt + /**，输入按钮或输入框名称，按回车即可定位。不会自动执行操作。按 Esc 返回。 支持系统的减少动画设置。


新版首次启动显示英文。选择「简体中文」即可切换，重新打开时会尝试沿用上次的选择。

[English](README.md) · [下载 0.2.1](https://github.com/xytlx/LXNoticeSift/releases/tag/v0.2.1) · [验证记录](docs/verification.md)

> [权利与来源](RIGHTS.md) · [下载最新版](https://github.com/xytlx/LXNoticeSift/releases/latest)　原项目名为 InboxLens，0.1.1 版名为 XytlxNoticeSift，自 0.1.2 起改用 LXNoticeSift。保留原有版权署名和历史版本以便追溯。


在 GitHub 通知页快速找到仍开放或重新打开的事项。依靠页面已有图标判断，保留原有顺序和已读状态。独立开源项目，与 GitHub 无隶属关系。

[离线试用](LXNoticeSift.html) · [解压安装](docs/INSTALL.txt) · [测试记录](docs/TESTING.md) · [更新记录](CHANGELOG.md) · [MIT](LICENSE)

## 选哪个文件

| 文件 | 适合谁 | 第一步 |
| --- | --- | --- |
| LXNoticeSift.html | 想先试用 | 保存原文件，双击用 Edge 或 Chrome 打开，断网也能用 |
| LXNoticeSift-Extension.zip | 希望在 GitHub 使用 | 解压到长期保留的文件夹，按下方步骤加载 |
| LXNoticeSift-Source.zip | 想查看或改进代码 | 解压后查看 extension、demo 和 tests 目录 |
| SHA256SUMS.txt | 想检查文件完整性 | 对照三个文件的 SHA-256 值。校验一致仅说明内容与清单相符 |

离线页用虚构数据演示。点 **专注模式**，第一页的 8 条会留下 4 条重点和 1 条未知。点 **模拟新通知** 看新增两条如何分流。点 **恢复全部** 后可见全部 10 条。展开任一示例，查看判断依据。刷新或点页尾 **重置示例** 可以从头试。

![离线页初始画面](docs/demo.png)

## 在电脑浏览器中安装

1. 右键解压 **LXNoticeSift-Extension.zip**。找到能直接看到 `manifest.json` 的那一级文件夹，保留在原位置。请只加载可信文件。
2. 将 `edge://extensions/` 或 `chrome://extensions/` 输入对应浏览器的地址栏，按回车。开启“开发人员模式”或“开发者模式”。选择“加载解压缩的扩展”或“加载已解压的扩展程序”，选中上述文件夹。
3. 在自己已登录的浏览器中打开或刷新 [GitHub 通知页](https://github.com/notifications)。列表上方应出现 LXNoticeSift 栏，无需另开弹窗。若页面没有变化，先确认扩展已启用、有权访问 github.com，再刷新。

卸载时在扩展管理页移除 LXNoticeSift，刷新通知页。更新或回退时请保留旧版文件夹，移除当前版本后加载目标版本。参见 [Edge 官方说明](https://learn.microsoft.com/en-us/microsoft-edge/extensions/getting-started/extension-sideloading) 和 [Chrome 官方说明](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world)。

下图来自临时 Edge 加载扩展后的离线样例。上方是实际筛选栏，下方是虚构列表。

![扩展在离线通知样例中的专注模式](docs/extension.png)

## 日常使用

- **专注模式** 用绿线突出开放和重新打开的通知。它们可能值得优先查看，但不一定需要你处理。这里没有分析收件人、分工或消息内容。
- **按状态查看**。单击某个状态。数字是已加载且原本可见的条数，不是账号总数。默认同时保留未知项，所以可见数可能高于该按钮的数字。想看严格匹配结果时取消“同时保留未知”。点“未知”可单看未能判定的行。
- **撤销** 返回上一次筛选条件，最多保留 30 步。**恢复全部** 清除筛选并恢复默认保留未知。它不改变 GitHub 自己隐藏的内容，也不会撤回用户在原站执行的操作。
- 同页追加的通知会自动重新判断。更换通知页地址或查询、刷新、离开页面后会重置本地筛选。没有自动翻页、拉取或跨页汇总。
- **原站操作仍有效**。点击 GitHub 通知可能引发原站已读行为。批量操作前请恢复全部并自行核对勾选范围。检测到原站已勾选通知时，扩展会暂停筛选并显示全部。取消勾选后可以重新筛选。这个防护依赖原站控件与事件，不能限制 GitHub 自身的快捷键和批量操作。

## 状态依据与限制

需求来自 [GitHub Community #15591](https://github.com/orgs/community/discussions/15591)。行、正文链接、原生复选框和主要图标语义参考了 [Refined GitHub 的公开实现，固定版本](https://github.com/refined-github/refined-github/blob/419ae6d45d4de7ecf760f13f8fdcd112df5846bd/source/features/select-notifications.tsx)。重新打开是对 [Primer 的 issue-reopened 图标](https://github.com/primer/octicons/blob/main/icons/issue-reopened-16.svg) 的条件支持。没有证据表明每个通知页都会单列这种图标。

只在 `.notifications-list-item` 内，读取 `.notification-list-item-link` 中有可见尺寸的 SVG 的类名。以下图标名均省略 `octicon-` 前缀。

| 显示 | 图标信号 |
| --- | --- |
| 开放 | issue-opened、git-pull-request |
| 重新打开 | issue-reopened |
| 已合并 | git-merge |
| 已关闭 | issue-closed、git-pull-request-closed、skip |
| 未知 | 草稿、讨论等其他图标，或没有明确图标、信号相互冲突 |

这是当前页面的分类，无法还原历史。若重新打开后页面只显示普通开放图标，就归为开放。标题含有“已合并”、颜色相似或操作按钮里有图标，都不会单独触发分类。即使是有依据的图标，站点改变其语义后仍可能误判。已关闭或已合并的讨论也可能仍需回复。

当列表、正文链接或图标整体无法识别，或发现行结构异常时，筛选栏会提示并恢复原样。可等待页面加载完成或刷新。若仍有异常，请暂时停用扩展并刷新。反馈时请用脱敏的模拟结构，避免提供私人仓库信息、截图中的身份数据或访问凭据。

仅面向 github.com 的桌面通知收件箱，主入口为 `/notifications` 及其查询参数。未支持企业自建域名。仅使用隔离浏览器和本地合成页面验证，未在真实登录账号上测试，无法保证适配 GitHub 所有灰度版本。

## 站点范围与隐私

- Manifest V3 [静态内容脚本](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts) 匹配 `https://github.com/*` 顶层文档。浏览器授予的站点访问范围涵盖整个 github.com，目的是从其他站内页面无刷新进入通知时也能工作。非通知路径不扫描列表或插入界面。只新增本机 storage 权限记住 English 或简体中文，并在本浏览器内的扩展标签间同步。未增加后台服务或其他站点访问权限。
- 在通知页读取结构、类名、显示和勾选状态，检查页面路径与查询变化。仅添加筛选栏、临时标记与样式，不点原站控件，不读取消息正文、链接地址、Cookie 或令牌，不发请求、存储历史、上传数据。筛选状态只留在当前页面内存中。
- 离线 HTML 无网络依赖，不访问登录账号。GitHub 网页本身的通信不受本扩展控制。

## 开发与许可

扩展源码可直接从 `extension` 加载。用 Node.js 20 或更新版本执行 `node --test` 及 `node tools/build.cjs --check`，均无需安装依赖。修改后用 `node tools/build.cjs` 重建单文件。浏览器测试和打包步骤见 [测试记录](docs/TESTING.md)。

本项目采用 [MIT 许可证](LICENSE)。界面、示例和图形均为本项目编写或绘制，示例截图由自动测试生成。参考了公开选择器与图标名称，未打包第三方实现、Octicons 图形、字体或运行时库。开发测试使用 [Playwright（Apache-2.0）](https://github.com/microsoft/playwright/blob/main/LICENSE)，浏览器与测试依赖不随包分发。
