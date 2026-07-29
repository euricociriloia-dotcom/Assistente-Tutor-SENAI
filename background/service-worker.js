'use strict';

chrome.runtime.onInstalled.addListener(() => {
  chrome.action.setBadgeBackgroundColor({ color: '#0b5cad' });
});

chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id) return;
  try {
    await chrome.tabs.sendMessage(tab.id, { type: 'MAT_TOGGLE_PANEL' });
  } catch (error) {
    console.warn('[Assistente EaD] Não foi possível abrir o painel nesta página.', error);
  }
});
