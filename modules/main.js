/* main.js — 主 controller
   职责：fetch 所有数据、渲染 tab 导航、调度 tab 切换、共享 state
*/
(function () {
  'use strict';

  // ---------- 全局状态（所有 renderer 共享）----------
  const state = {
    meta: null,
    items: null,
    reverseIndex: null,
    dungeonMaterials: null,
    credits: null,
    tabs: null,
    currentTab: null,
    // 共享 UI 状态（renderer 可读写）
    ui: {
      selectedType: null,     // 物属过滤
      searchQuery: '',
      selectedItem: null,     // 当前查看的装备
    },
  };

  // 注册表：tab id → render(container, state)
  const renderers = {};
  window.registerRenderer = function (id, fn) {
    renderers[id] = fn;
  };

  // ---------- 数据加载 ----------
  async function loadAll() {
    const tasks = [
      ['meta', 'data/meta.json'],
      ['items', 'data/items.json'],
      ['reverseIndex', 'data/reverse_index.json'],
      ['dungeonMaterials', 'data/dungeon_materials.json'],
      ['dungeonSources', 'data/dungeon_sources.json'],
      ['credits', 'data/credits.json'],
      ['tabs', 'data/tabs.json'],
    ];
    await Promise.all(tasks.map(async ([key, path]) => {
      try {
        const r = await fetch(path);
        if (!r.ok) throw new Error(`${path}: ${r.status}`);
        state[key] = await r.json();
      } catch (e) {
        console.error(`Failed to load ${key}:`, e);
        throw e;
      }
    }));
  }

  // ---------- 渲染 tab 导航 ----------
  function renderTabBar() {
    const bar = document.getElementById('tabBar');
    bar.innerHTML = '';
    state.tabs.tabs.forEach((tab, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.title = tab.description || tab.label;
      btn.innerHTML = `<span>${tab.icon || ''}</span><span>${tab.label}</span>`;
      btn.addEventListener('click', () => switchTab(tab.id));
      btn.dataset.tabId = tab.id;
      bar.appendChild(btn);
    });
  }

  // ---------- 切换 tab ----------
  function switchTab(tabId) {
    const tab = state.tabs.tabs.find(t => t.id === tabId);
    if (!tab) return;
    state.currentTab = tabId;

    document.querySelectorAll('.tab-bar button').forEach(b => {
      b.classList.toggle('active', b.dataset.tabId === tabId);
    });

    const container = document.getElementById('tabContainer');
    container.innerHTML = '';

    const fn = renderers[tab.renderer];
    if (!fn) {
      container.innerHTML = `<div class="empty-state"><div class="icon">⚠️</div>
        <p>未找到 renderer: <code>${tab.renderer}</code></p></div>`;
      return;
    }
    try {
      fn(container, state);
    } catch (e) {
      console.error('Renderer error:', e);
      container.innerHTML = `<div class="empty-state"><div class="icon">💥</div>
        <p>渲染失败: ${e.message}</p></div>`;
    }
  }

  // ---------- 头部信息填充 ----------
  function fillHeader() {
    const m = state.meta;
    if (!m) return;
    document.getElementById('versionBadge').textContent = m.version;
    document.getElementById('totalItems').textContent = m.totalItems.toLocaleString();
    document.getElementById('totalDungeonMats').textContent = m.totalDungeonMats.toLocaleString();
    document.getElementById('totalReverse').textContent = Object.keys(state.reverseIndex).length.toLocaleString();
    const srcLink = document.getElementById('sourceLink');
    srcLink.href = m.sourceUrl;
    srcLink.textContent = m.author;
    document.getElementById('footerMeta').textContent =
      `最后构建 ${m.lastBuild} · ${m.totalItems} 装备 / ${m.totalDungeonMats} 副本材料 / ${Object.keys(state.reverseIndex).length} 合成材料`;
  }

  // ---------- 启动 ----------
  async function boot() {
    try {
      await loadAll();
      fillHeader();
      renderTabBar();
      // 默认第一个 tab
      switchTab(state.tabs.tabs[0].id);
    } catch (e) {
      document.getElementById('tabContainer').innerHTML =
        `<div class="empty-state"><div class="icon">💥</div>
         <p>数据加载失败: ${e.message}</p>
         <p style="margin-top:8px;font-size:12px;">请确认通过 HTTP 服务访问（不能直接 file:// 打开）</p></div>`;
    }
  }

  // 暴露 state 供 renderer 调试
  window.__wikiState = state;
  document.addEventListener('DOMContentLoaded', boot);
})();
