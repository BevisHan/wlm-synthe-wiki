/* all-items.js — 全部装备 tab
   功能：搜索 + 物属过滤 + 等级过滤 + 点击看详情
*/
registerRenderer('renderAllItems', function (container, state) {
  // ---------- 渲染过滤栏 ----------
  const filter = document.createElement('div');
  filter.className = 'filter-bar';

  const types = Object.keys(state.meta.typeCounts);
  const typeChips = ['<button class="type-chip active" data-type="">全部</button>']
    .concat(types.map(t => `<button class="type-chip" data-type="${t}">${t} <small>(${state.meta.typeCounts[t]})</small></button>`))
    .join('');

  filter.innerHTML = `
    <div class="filter-group" style="width:100%;">
      <input type="search" id="aiSearch" placeholder="搜索装备名（如 斩龙刀、黑主教袍）" style="flex:1;">
    </div>
    <div class="filter-group" style="width:100%;">
      <label>物属：</label>
      <div class="type-chips" id="aiTypes">${typeChips}</div>
    </div>
    <div class="filter-group">
      <label>最低等级：</label>
      <select id="aiMinLv">
        <option value="0">全部</option>
        ${[100, 90, 80, 70, 60, 50, 40].map(lv => `<option value="${lv}">Lv.${lv}+</option>`).join('')}
      </select>
    </div>
    <div class="result-count" id="aiCount"></div>
  `;
  container.appendChild(filter);

  // ---------- 列表区 ----------
  const grid = document.createElement('div');
  grid.className = 'item-grid';
  grid.id = 'aiGrid';
  container.appendChild(grid);

  // ---------- 状态 ----------
  const ui = { search: '', type: '', minLv: 0, selectedId: null };

  function applyFilters() {
    const q = ui.search.trim().toLowerCase();
    const t = ui.type;
    const minLv = parseInt(ui.minLv, 10);
    const filtered = state.items.filter(it => {
      if (t && it.type !== t) return false;
      if (it.level < minLv) return false;
      if (q && !it.name.toLowerCase().includes(q)) return false;
      return true;
    });
    document.getElementById('aiCount').textContent =
      `共 ${filtered.length.toLocaleString()} / ${state.items.length.toLocaleString()} 个装备`;
    renderGrid(filtered);
  }

  function renderGrid(items) {
    grid.innerHTML = '';
    if (items.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">
        <div class="icon">🔍</div><p>没找到符合条件的装备</p></div>`;
      return;
    }
    const frag = document.createDocumentFragment();
    items.forEach(it => {
      const card = document.createElement('div');
      card.className = 'item-card' + (it.recipes && it.recipes.length > 0 ? ' has-recipes' : '');
      card.dataset.id = it.id;
      const recipeCount = (it.recipes || []).length;
      const recipePreview = (it.recipes && it.recipes[0] && it.recipes[0].formulas && it.recipes[0].formulas[0])
        ? it.recipes[0].formulas[0].text : '';
      const tags = [];
      if (it.tierList) tags.push(`<span class="item-tag tier-${it.tierList}">${it.tierList}</span>`);
      if (it.tags && it.tags.length) tags.push(...it.tags.map(t => `<span class="item-tag">${t}</span>`));
      const recommended = (it.recipes || []).some(r => (r.recipeTabs || []).some(rt => /推荐/.test(rt.tag || '')));
      if (recommended) tags.push(`<span class="item-tag recommended">推荐</span>`);
      card.innerHTML = `
        <div class="item-name">${it.name}</div>
        <div class="item-meta">
          <span class="item-level">Lv.${it.level}</span>
          <span class="item-type">${it.type}</span>
          <span>${recipeCount} 配方</span>
        </div>
        ${recipePreview ? `<div class="item-recipes">${escapeHTML(recipePreview)}</div>` : ''}
        ${tags.length ? `<div class="item-tags">${tags.join('')}</div>` : ''}
      `;
      card.addEventListener('click', () => showDetail(it));
      frag.appendChild(card);
    });
    grid.appendChild(frag);
  }

  // ---------- 详情面板 ----------
  function showDetail(item) {
    const panel = document.createElement('div');
    panel.className = 'detail-panel';
    panel.style.marginTop = '20px';

    const recommended = (item.recipes || []).filter(r =>
      (r.recipeTabs || []).some(rt => /推荐/.test(rt.tag || '') && !/不推荐/.test(rt.tag || ''))
    );
    const notRecommended = (item.recipes || []).filter(r =>
      (r.recipeTabs || []).some(rt => /不推荐/.test(rt.tag || ''))
    );
    const others = (item.recipes || []).filter(r => !recommended.includes(r) && !notRecommended.includes(r));

    const tags = [];
    if (item.tierList) tags.push(`<span class="item-tag tier-${item.tierList}">${item.tierList}</span>`);
    if (item.tags && item.tags.length) tags.push(...item.tags.map(t => `<span class="item-tag">${t}</span>`));

    const dungeonMatNames = new Set(state.dungeonMaterials.map(d => d.name || d));

    panel.innerHTML = `
      <h2>${item.name} ${tags.join('')}</h2>
      <div class="detail-meta">
        <span class="item-level">Lv.${item.level}</span>
        <span class="item-type">物属：${item.type}</span>
        <span>${item.recipes ? item.recipes.length : 0} 个配方</span>
        <span>更新于 ${item.lastUpdated || '—'}</span>
      </div>

      ${item.images && item.images.length ? `<div>${item.images.map(s => `<img src="${s}" alt="${item.name}" style="max-width:200px;margin:4px;">`).join('')}</div>` : ''}
      ${item.notes ? `<div style="background:var(--bg-2);padding:10px;border-radius:6px;margin:10px 0;">${escapeHTML(item.notes)}</div>` : ''}

      ${recommended.length ? `<h3>⭐ 推荐配方 (${recommended.length})</h3>${recommended.map(r => renderRecipe(r, dungeonMatNames)).join('')}` : ''}
      ${others.length ? `<h3>其他配方 (${others.length})</h3>${others.map(r => renderRecipe(r, dungeonMatNames)).join('')}` : ''}
      ${notRecommended.length ? `<h3>⚠️ 不推荐 (${notRecommended.length})</h3>${notRecommended.map(r => renderRecipe(r, dungeonMatNames)).join('')}` : ''}
      ${!item.recipes || item.recipes.length === 0 ? '<p style="color:var(--text-2);">该装备暂无合成配方</p>' : ''}

      <h3>历史变更</h3>
      ${item.history && item.history.length
        ? `<ul>${item.history.map(h => `<li>${h.date}: ${escapeHTML(h.change)}</li>`).join('')}</ul>`
        : '<p style="color:var(--text-2);">暂无变更记录（扩展字段，可补充）</p>'}
    `;
    // 移除旧详情
    const old = container.querySelector('.detail-panel');
    if (old) old.remove();
    container.appendChild(panel);
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    // 绑定材料点击
    panel.querySelectorAll('.material-chip').forEach(c => {
      c.addEventListener('click', () => {
        const name = c.dataset.mat;
        if (!name) return;
        if (dungeonMatNames.has(name)) {
          state.currentTab = 'dungeon-tree';
          switchTab('dungeon-tree');
        } else {
          // 反向索引跳转：跳到 all-items 并搜索
          ui.search = name;
          document.getElementById('aiSearch').value = name;
          ui.selectedId = null;
          applyFilters();
        }
      });
    });
  }

  function renderRecipe(r, dungeonMatNames) {
    const rt = (r.recipeTabs || [])[0] || {};
    const tagText = rt.tag || '';
    const tagClass = /不推荐/.test(tagText) ? 'not-recommended'
      : /推荐/.test(tagText) ? 'recommended' : '';
    const formulaText = (r.formulas || []).map(f => f.text).join('；');
    const mats = (r.materials || []).map(m => {
      const isDungeon = dungeonMatNames.has(m.name);
      // m.level 原始数据是字符串如 "Lv.90"（已含 Lv. 前缀），直接用
      const lvStr = m.level ? (typeof m.level === 'string' && m.level.startsWith('Lv') ? ` ${m.level}` : ` Lv.${m.level}`) : '';
      return `<span class="material-chip${isDungeon ? ' dungeon' : ''}" data-mat="${m.name}">
        ${m.name}${lvStr}${m.type ? ` (${m.type})` : ''}
      </span>`;
    }).join('');
    return `<div class="recipe-block">
      <div class="recipe-source">${rt.source || ''} · ${rt.title || ''}
        <span class="recipe-tag ${tagClass}">${tagText || '未标注'}</span>
      </div>
      ${formulaText ? `<div class="recipe-formula">${escapeHTML(formulaText)}</div>` : ''}
      ${mats ? `<div class="recipe-materials">${mats}</div>` : ''}
    </div>`;
  }

  // ---------- 事件绑定 ----------
  filter.querySelector('#aiSearch').addEventListener('input', e => {
    ui.search = e.target.value;
    applyFilters();
  });
  filter.querySelector('#aiTypes').addEventListener('click', e => {
    const chip = e.target.closest('.type-chip');
    if (!chip) return;
    filter.querySelectorAll('.type-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    ui.type = chip.dataset.type;
    applyFilters();
  });
  filter.querySelector('#aiMinLv').addEventListener('change', e => {
    ui.minLv = e.target.value;
    applyFilters();
  });

  // ---------- 首次渲染 ----------
  applyFilters();
});

function escapeHTML(s) {
  if (typeof s !== 'string') return s;
  return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
