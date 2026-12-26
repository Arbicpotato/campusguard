// Put your live site address here, without a slash at the end
const SITE = 'https://campusguard-arbicpotato.vercel.app';

chrome.runtime.onInstalled.addListener(() =>
  chrome.contextMenus.create({ id: 'check', title: 'Check with CampusGuard', contexts: ['selection'] }));

// The text travels after "#", so it is not sent to the web server with the page request
chrome.contextMenus.onClicked.addListener(info =>
  chrome.tabs.create({ url: `${SITE}/verify#offer=${encodeURIComponent(info.selectionText.slice(0, 5000))}` }));
