/* recipe-calc.js — 试算表 tab
   按主属+副属+等级范围查询装备
*/
registerRenderer('renderRecipeCalc', function (container, state) {
  const types = Object.keys(state.meta.typeCounts);
  const filter = document.createElement('div');
  filter.className = 'filter-bar';
  filter.innerHTML = `
    <div class="filter-group">
      <label>主属：</label>
      <select id="rcPrimary">
        <option value="">全部</option>
        ${types.map(t => `<option value="${t}">${t} (${state.meta.typeCounts[t]})</option>`).join('')}
      </select>
    </div>
    <div class="filter-group">
      <label>副属（材料含）：</label>
      <input type="text" id="rcSubMat" placeholder="如 蓝羽功夫装" style="min-width:160px;">
    </div>
    <div class="filter-group">
      <label>等级范围：</label>
      <select id="rcLvMin">
        <option value="0">不限</option>
        ${[100,90,80,75,70,65,60,50,40,30,20,10].map(lv => `<option value="${lv}">Lv.${lv}+</option>`).join('')}
      </select>
      <span>~</span>
      <select id="rcLvMax">
        <option value="200">不限</option>
        ${[100,90,80,75,70,65,60,50,40,30,20,10].map(lv => `<option value="${lv}">Lv.${lv}-</option>`).join('')}
      </select>
    </div>
    <div class="filter-group">
      <label>书类：</label>
      <select id="rcBook">
        <option value="">不限</option>
        <option value="书">书</option>
        <option value="书1">书1</option>
        <option value="书2">书2</option>
        <option value="书3">书3</option>
        <option value="书4">书4</option>
      </select>
    </div>
    <div class="result-count" id="rcCount"></div>
  `;
  container.appendChild(filter);

  const grid = document.createElement('div');
  grid.className = 'item-grid';
  container.appendChild(grid);

  const ui = { primary: '', subMat: '', lvMin: 0, lvMax: 200, book: '' };

  function apply() {
    const sub = ui.subMat.trim();
    let list = state.items.filter(it => {
      if (ui.primary && it.type !== ui.primary) return false;
      if (it.level < ui.lvMin || it.level > ui.lvMax) return false;
      if (sub || ui.book) {
        if (!it.recipes) return false;
        const matchSub = sub ? it.recipes.some(r => (r.materials || []).some(m => m.name.includes(sub))) : true;
        if (!matchSub) return false;
        if (ui.book) {
          const bookOk = it.recipes.some(r => (r.materials || []).some(m => (m.name || '').includes(ui.book)));
          if (!bookOk) return false;
        }
      }
      return true;
    });
    list.sort((a, b) => b.level - a.level);

    document.getElementById('rcCount').textContent = `共 ${list.length.toLocaleString()} 个装备`;
    render(list);
  }

  function render(list) {
    grid.innerHTML = '';
    if (list.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">
        <div class="icon">🧪</div><p>无符合条件的装备</p></div>`;
      return;
    }
    const frag = document.createDocumentFragment();
    list.slice(0, 200).forEach(it => {
      const card = document.createElement('div');
      card.className = 'item-card' + (it.recipes && it.recipes.length > 0 ? ' has-recipes' : '');
      card.innerHTML = `
        <div class="item-name">${it.name}</div>
        <div class="item-meta">
          <span class="item-level">Lv.${it.level}</span>
          <span class="item-type">${it.type}</span>
          <span>${it.recipes ? it.recipes.length : 0} 配方</span>
        </div>
      `;
      card.addEventListener('click', () => {
        state.currentTab = 'all-items';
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
    if (list.length > 200) {
      const more = document.createElement('div');
      more.className = 'empty-state';
      more.style.gridColumn = '1/-1';
      more.innerHTML = `<p>仅显示前 200 个，还有 ${list.length - 200} 个。试试缩小条件。</p>`;
      grid.appendChild(more);
    }
  }

  ['rcPrimary', 'rcSubMat', 'rcLvMin', 'rcLvMax', 'rcBook'].forEach(id => {
    const el = filter.querySelector('#' + id);
    const evt = el.tagName === 'INPUT' ? 'input' : 'change';
    el.addEventListener(evt, () => {
      ui.primary = filter.querySelector('#rcPrimary').value;
      ui.subMat = filter.querySelector('#rcSubMat').value;
      ui.lvMin = parseInt(filter.querySelector('#rcLvMin').value, 10);
      ui.lvMax = parseInt(filter.querySelector('#rcLvMax').value, 10);
      ui.book = filter.querySelector('#rcBook').value;
      apply();
    });
  });

  apply();
});
