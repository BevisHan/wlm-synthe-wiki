/* dungeon-tree.js — 副本材料合成树 tab
   真正的副本名 (dungeon_sources) → 哪些装备用它合成 → 这些装备还能再合成什么
*/
registerRenderer('renderDungeonTree', function (container, state) {
  const filter = document.createElement('div');
  filter.className = 'filter-bar';
  filter.innerHTML = `
    <div class="filter-group" style="width:100%;">
      <input type="search" id="dtSearch" placeholder="搜索副本名" style="flex:1;">
    </div>
    <div class="result-count" id="dtCount"></div>
  `;
  container.appendChild(filter);

  const tree = document.createElement('div');
  tree.className = 'tree';
  container.appendChild(tree);

  // 过滤掉描述性条目（"副本" 单独 / 长度过长 / 含特殊注释）
  const rawNames = state.dungeonSources || [];
  const dungeonNames = rawNames.filter(n =>
    n && n.length >= 3 && n.length <= 12 && !/^副本$/.test(n)
  );

  // 装备 idx: name → [item]
  const itemByName = new Map();
  state.items.forEach(it => {
    if (!itemByName.has(it.name)) itemByName.set(it.name, []);
    itemByName.get(it.name).push(it);
  });

  // 哪些装备直接用副本材料（深度 1）
  function getDirectChildren(matName) {
    const items = state.reverseIndex[matName] || [];
    return items.map(r => itemByName.get(r.item)).filter(Boolean).flat();
  }

  // 哪些装备用了"直接子装备"（深度 2）
  function getIndirectChildren(equipmentNames) {
    const seen = new Set(equipmentNames);
    const out = [];
    equipmentNames.forEach(name => {
      (state.reverseIndex[name] || []).forEach(upper => {
        if (seen.has(upper.item)) return;
        const upperItems = itemByName.get(upper.item) || [];
        upperItems.forEach(it => { seen.add(upper.item); out.push(it); });
      });
    });
    return out;
  }

  const ui = { search: '' };

  function render() {
    const q = ui.search.trim().toLowerCase();
    const filtered = dungeonNames.filter(n => !q || n.toLowerCase().includes(q));
    document.getElementById('dtCount').textContent = `共 ${filtered.length} / ${dungeonNames.length} 个副本`;
    tree.innerHTML = '';

    if (filtered.length === 0) {
      tree.innerHTML = `<div class="empty-state"><div class="icon">🌳</div><p>无匹配副本</p></div>`;
      return;
    }

    const frag = document.createDocumentFragment();
    filtered.forEach(matName => {
      const node = document.createElement('div');
      node.className = 'tree-node';

      const direct = getDirectChildren(matName);
      const directNames = [...new Set(direct.map(d => d.name))];
      const indirect = getIndirectChildren(directNames);
      const indirectUnique = [];
      const seen = new Set();
      indirect.forEach(it => {
        const k = it.name + '|' + it.level + '|' + it.type;
        if (!seen.has(k)) { seen.add(k); indirectUnique.push(it); }
      });

      const childrenHTML = (() => {
        if (direct.length === 0) return '<div style="color:var(--text-2);font-size:12px;margin:6px 0 0 24px;">暂未收录该副本的产出装备</div>';
        let html = '<div class="tree-children">';
        direct.slice(0, 30).forEach(it => {
          const upperEntries = state.reverseIndex[it.name] || [];
          const upperHTML = upperEntries.length
            ? `<div class="tree-children">${upperEntries.slice(0, 8).map(upper => {
                const upperItems = itemByName.get(upper.item) || [];
                if (upperItems.length === 0) return '';
                const u = upperItems[0];
                return `<div class="tree-node">
                  <span class="tree-label equipment" data-item-id="${u.id}">${u.name} <small>Lv.${u.level} ${u.type}</small></span>
                </div>`;
              }).join('')}</div>`
            : '';
          html += `<div class="tree-node">
            <span class="tree-label equipment" data-item-id="${it.id}">${it.name} <small>Lv.${it.level} ${it.type}</small></span>
            ${upperHTML}
          </div>`;
        });
        if (direct.length > 30) html += `<div style="color:var(--text-2);font-size:12px;padding:6px;">…还有 ${direct.length - 30} 个直接装备</div>`;
        html += '</div>';
        return html;
      })();

      node.innerHTML = `
        <span class="tree-label dungeon" title="副本">📍 ${matName}
          <span class="tree-count">${direct.length} 装备 · ${indirectUnique.length} 二阶</span>
        </span>
        ${childrenHTML}
      `;
      frag.appendChild(node);
    });
    tree.appendChild(frag);

    // 绑定装备点击 → 跳到 all-items 详情
    tree.querySelectorAll('.tree-label.equipment').forEach(el => {
      el.addEventListener('click', () => {
        const id = el.dataset.itemId;
        const allBtn = document.querySelector('.tab-bar button[data-tab-id="all-items"]');
        if (allBtn) allBtn.click();
        setTimeout(() => {
          const card2 = document.querySelector(`.item-card[data-id="${id}"]`);
          if (card2) card2.click();
        }, 80);
      });
    });
  }

  filter.querySelector('#dtSearch').addEventListener('input', e => {
    ui.search = e.target.value;
    render();
  });
  render();
});
