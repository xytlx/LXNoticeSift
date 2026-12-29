# LXNoticeSift

**0.2.1**  In the offline page, press **Alt + /** to find a button or field. Enter moves focus without activating it. Esc returns to your work. Keyboard focus is easier to see and the page respects reduced motion.


Filter loaded GitHub notifications locally without changing their read state.

[**Download LXNoticeSift.html**](https://github.com/xytlx/LXNoticeSift/releases/latest/download/LXNoticeSift.html) · [All downloads](https://github.com/xytlx/LXNoticeSift/releases/latest) · [Chinese guide](README.zh-CN.md)

![The LXNoticeSift workspace using demonstration data](docs/preview.png)

## Getting started

Save **LXNoticeSift.html** and open it in a recent desktop version of Edge or Chrome. The source ZIP is for developers. The interface starts in English. Switch to Simplified Chinese in the app. If local preference storage is unavailable, the switch works for the current session.

1. Try the HTML demo first. Its notifications are fictional. Select **Focus mode** to highlight open and reopened items. Unknown states remain visible by default. Expand a sample row for the reason.
2. Choose a state or turn off **Keep unknowns** for a narrower view. **Undo** returns to the last view. **Restore all** clears these filters.
3. For an actual inbox, load the separate unpacked extension below, then open or reload your [GitHub notifications](https://github.com/notifications). It counts loaded, visible rows only. If you select messages on GitHub or the page structure changes, filtering pauses and original rows reappear.

The extension runs on top-level github.com pages to handle navigation without a full reload. On notification pages it checks visible icons and selection state. It does not read message titles, click controls, send requests or change read status. Only the English or Simplified Chinese preference uses local extension storage. Filter history stays in memory. The offline demo has its own local language setting.

## Browser extension

Download [LXNoticeSift-Extension.zip](https://github.com/xytlx/LXNoticeSift/releases/latest/download/LXNoticeSift-Extension.zip) and extract it. In the browser extension settings, enable developer mode, choose **Load unpacked**, and select the folder containing `manifest.json`. Remove the extension from the same settings page. Managed browsers may restrict this option.

## Verification and support

The latest release provides the downloadable files and SHA256SUMS.txt. Keep the old version and export important data before upgrading. Check the new copy before retiring the previous one. For bug reports, include a small synthetic example and the app version. Never post private files or credentials.

[Build and test](docs/verification.md) · [Release notes](CHANGELOG.md) · [Rights and credits](RIGHTS.md) · [MIT license](LICENSE)
