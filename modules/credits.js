/* credits.js — 资料鸣谢 tab */
registerRenderer('renderCredits', function (container, state) {
  const c = state.credits;
  const m = state.meta;
  const wrap = document.createElement('div');

  // 配方来源统计
  const recipeStats = Object.entries(m.recipeSourceTags)
    .sort((a, b) => b[1] - a[1])
    .map(([tag, n]) => `<span class="stat-pill">${tag} <strong>${n}</strong></span>`).join('');

  // 书类统计
  const bookStats = Object.entries(m.bookTags)
    .sort((a, b) => b[1] - a[1])
    .map(([tag, n]) => `<span class="stat-pill">${tag} <strong>${n}</strong></span>`).join('');

  // 物属统计
  const typeStats = Object.entries(m.typeCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([t, n]) => `<span class="stat-pill">${t} <strong>${n}</strong></span>`).join('');

  wrap.innerHTML = `
    <div class="credit-section">
      <h3>🌟 原始作品</h3>
      <ul class="credit-list">
        <li><strong>${c.originalSite.name}</strong> · ${c.originalSite.version}</li>
        <li>作者：<a href="${c.originalSite.url}" target="_blank" rel="noopener">${c.originalSite.author}</a></li>
        <li>地址：<a href="${c.originalSite.url}" target="_blank" rel="noopener">${c.originalSite.url}</a></li>
        <li>联系：vengwang@gmail.com · <a href="https://www.facebook.com/" target="_blank" rel="noopener">Facebook</a></li>
      </ul>
    </div>

    <div class="credit-section">
      <h3>📦 本社区版</h3>
      <ul class="credit-list">
        <li>${c.dataSource}</li>
        <li>维护：BevisHan · 联系方式：见 GitHub 仓库</li>
        <li>技术栈：原生 HTML/CSS/JS + JSON 数据，GitHub Pages 静态托管</li>
        <li>数据规模：${m.totalItems} 装备 / ${m.totalDungeonMats} 副本材料 / ${Object.keys(state.reverseIndex).length} 合成材料</li>
        <li>最后构建：${m.lastBuild}</li>
      </ul>
    </div>

    <div class="credit-section">
      <h3>📜 配方资料来源</h3>
      <ul class="credit-list">
        ${c.sources.map(s => `<li>${s}</li>`).join('')}
      </ul>
    </div>

    <div class="credit-section">
      <h3>📊 配方标注统计</h3>
      <div class="tag-grid">${recipeStats}</div>
    </div>

    <div class="credit-section">
      <h3>📚 书类配方统计</h3>
      <div class="tag-grid">${bookStats}</div>
    </div>

    <div class="credit-section">
      <h3>🧬 物属装备数量分布</h3>
      <div class="tag-grid">${typeStats}</div>
    </div>

    <div class="credit-section">
      <h3>🛠️ 未来扩展预留</h3>
      <ul class="credit-list">
        <li>每个装备预留了图鉴、备注、标签、推荐职业、评级、变更历史等字段（详见 <code>data/items.json</code>）</li>
        <li>tab 系统配置化（<code>data/tabs.json</code>），加新 tab = 加 1 个 JSON 条目 + 1 个 JS 模块</li>
        <li>欢迎社区贡献：Fork → 补全数据 → Pull Request</li>
      </ul>
    </div>
  `;
  container.appendChild(wrap);
});
