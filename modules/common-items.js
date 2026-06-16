/* common-items.js — 常用装备 tab
   视图：所有有"推荐"标签的装备（高阶推荐优先，按等级倒序）
*/
registerRenderer('renderCommonItems', function (container, state) {
  const filter = document.createElement('div');
  filter.className = 'filter-bar';
  filter.innerHTML = `
    <div class="filter-group" style="width:100%;">
      <input type="search" id="ciSearch" placeholder="搜索装备名" style="flex:1;">
    </div>
    <div class="filter-group">
      <label>显示：</label>
      <select id="ciFilter">
        <option value="all">所有推荐</option>
        <option value="high">仅高阶·推荐</option>
        <option value="book">带书类配方</option>
      </select>
    </div>
    <div class="result-count" id="ciCount"></div>
  `;
  container.appendChild(filter);

  const grid = document.createElement('div');
  grid.className = 'item-grid';
  container.appendChild(grid);

  function getRecommendedTag(r) {
    return (r.recipeTabs || []).map(rt => rt.tag || '').join(' ');
  }

  // 预筛选
  const recommended = state.items.filter(it => {
    if (!it.recipes || it.recipes.length === 0) return false;
    return it.recipes.some(r => /推荐/.test(getRecommendedTag(r)) && !/不推荐/.test(getRecommendedTag(r)));
  }).sort((a, b) => b.level - a.level);

  const ui = { search: '', mode: 'all' };

  function apply() {
    const q = ui.search.trim().toLowerCase();
    let list = recommended;
    if (ui.mode === 'high') {
      list = list.filter(it => it.recipes.some(r => /高阶.*推荐/.test(getRecommendedTag(r))));
    } else if (ui.mode === 'book') {
      list = list.filter(it => it.recipes.some(r => /书/.test(getRecommendedTag(r))));
    }
    if (q) list = list.filter(it => it.name.toLowerCase().includes(q));
    document.getElementById('ciCount').textContent =
      `共 ${list.length.toLocaleString()} / ${recommended.length.toLocaleString()} 个推荐装备`;
    render(list);
  }

  function render(list) {
    grid.innerHTML = '';
    if (list.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">
        <div class="icon">⭐</div><p>无推荐装备</p></div>`;
      return;
    }
    const frag = document.createDocumentFragment();
    list.forEach(it => {
      const topRecipe = it.recipes.find(r => /推荐/.test(getRecommendedTag(r)) && !/不推荐/.test(getRecommendedTag(r)));
      const tagText = topRecipe ? (topRecipe.recipeTabs[0]?.tag || '') : '';
      const formula = topRecipe && topRecipe.formulas && topRecipe.formulas[0] ? topRecipe.formulas[0].text : '';
      const card = document.createElement('div');
      card.className = 'item-card has-recipes';
      card.innerHTML = `
        <div class="item-name">${it.name}</div>
        <div class="item-meta">
          <span class="item-level">Lv.${it.level}</span>
          <span class="item-type">${it.type}</span>
          <span class="recipe-tag ${/不推荐/.test(tagText) ? 'not-recommended' : 'recommended'}">${tagText}</span>
        </div>
        ${formula ? `<div class="item-recipes">${escapeHTML(formula)}</div>` : ''}
      `;
      card.addEventListener('click', () => {
        // 跳到全部装备 tab 查看详情
        state.currentTab = 'all-items';
        // 直接渲染 detail 模式
        const allBtn = document.querySelector('.tab-bar button[data-tab-id="all-items"]');
        if (allBtn) allBtn.click();
        setTimeout(() => {
          const card2 = document.querySelector(`.item-card[data-id="${it.id}"]`);
          if (card2) card2.click();
        }, 50);
      });
      frag.appendChild(card);
    });
    grid.appendChild(frag);
  }

  filter.querySelector('#ciSearch').addEventListener('input', e => { ui.search = e.target.value; apply(); });
  filter.querySelector('#ciFilter').addEventListener('change', e => { ui.mode = e.target.value; apply(); });

  apply();
});
