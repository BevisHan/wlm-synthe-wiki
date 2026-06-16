# 飘流幻境M·新炼金百科 (社区版)

> 在 [原作 v0.1.1](https://ouihon.github.io/wlm-synthe-wiki/) 基础上全量抓取并开放为社区共享版本。

## 规模

- **1,248** 个装备（按 `name|Lv.X|type` 去重）
- **43** 个副本材料
- **634** 个合成材料 → 装备反向索引
- **2** 个配方资料来源（GG 黑主教袍配方 + Gu Dia 部分装备）

## 本地预览

```bash
cd wlm-synthe-wiki
python3 -m http.server 8000
# 访问 http://localhost:8000
```

## 部署到 GitHub Pages

1. 在 GitHub 手动创建空 repo `wlm-synthe-wiki`（不要勾选 README / .gitignore / license）
2. 本地首次 push：

```bash
cd wlm-synthe-wiki
git init
git checkout -b main
git add .
git commit -m "init: 1248 装备 · 43 副本材料 · 5 tab · L2 配置化"
git remote add origin https://github.com/BevisHan/wlm-synthe-wiki.git
git push -u origin main
```

3. GitHub repo → Settings → Pages → Branch: `main` / `/(root)` → Save
4. 1-2 分钟后访问 `https://BevisHan.github.io/wlm-synthe-wiki/`

## 项目结构

```
wlm-synthe-wiki/
├── index.html                  # 入口
├── data/                       # 数据层
│   ├── items.json              #   1248 装备（含扩展字段）
│   ├── meta.json               #   站点元信息
│   ├── credits.json            #   鸣谢页数据
│   ├── dungeon_materials.json  #   43 副本材料
│   ├── reverse_index.json      #   634 材料→装备
│   └── tabs.json               #   tab 配置（L2 核心）
├── modules/                    # 渲染层
│   ├── main.js                 #   主 controller
│   ├── all-items.js            #   全部装备 tab
│   ├── common-items.js         #   常用装备 tab
│   ├── recipe-calc.js          #   试算表 tab
│   ├── dungeon-tree.js         #   副本材料合成树 tab
│   └── credits.js              #   资料鸣谢 tab
├── css/
│   └── style.css               # 暗色主题
├── scripts/
│   └── build_data.py           # 重新生成 data/ 的工具
└── README.md
```

## 如何加新 tab（L2 扩展位）

**示例**：加一个"装备图鉴" tab

1. **编辑 `data/tabs.json`**：在 `tabs` 数组追加：

```json
{
  "id": "item-gallery",
  "label": "装备图鉴",
  "icon": "🖼️",
  "renderer": "renderItemGallery",
  "description": "按图鉴浏览装备（需补全 images 字段）"
}
```

2. **创建 `modules/item-gallery.js`**：

```js
registerRenderer('renderItemGallery', function (container, state) {
  // 任意渲染逻辑
  const withImg = state.items.filter(it => it.images && it.images.length > 0);
  container.innerHTML = `<p>已有 ${withImg.length} 个装备上传了图鉴。</p>`;
});
```

3. **在 `index.html` 加一行**：

```html
<script src="modules/item-gallery.js"></script>
```

搞定。无须改其他文件。

## 扩展字段使用

每个装备对象（`data/items.json`）的扩展字段：

| 字段 | 类型 | 用途 | 示例 |
|---|---|---|---|
| `images` | string[] | 装备图鉴 URL 列表 | `["https://.../xxx.png"]` |
| `notes` | string | 自由文本备注 | "毕业装，PVE 必带" |
| `tags` | string[] | 自定义标签 | `["毕业装", "PVE", "本服限定"]` |
| `recommendedFor` | string[] | 推荐职业/场景 | `["刺客", "副本"]` |
| `tierList` | string | T1-T5 评级 | `"T1"` |
| `history` | object[] | 版本变更 | `[{date: "2026-07-01", change: "新增书4配方"}]` |
| `lastUpdated` | string | 最后更新日期 | `"2026-07-01"` |

补全这些字段的途径：

- **手动编辑**：用编辑器直接改 `data/items.json`（每条一个 dict，字段清晰）
- **脚本批量**：在 `scripts/` 加 Python 脚本，遍历 items 修改字段
- **社区 PR**：其他人 fork 仓库后修改 → 提 PR 合并

## 数据来源

- 全部 1,248 装备数据从 [https://ouihon.github.io/wlm-synthe-wiki/](https://ouihon.github.io/wlm-synthe-wiki/) v0.1.1 于 2026-06-15 全量抓取
- 原作作者：Pepper Cold (vengwang@gmail.com)
- 鸣谢：Gu Dia 桑 提供大量帮助

## 许可

本社区版代码 MIT。数据本身为游戏社区共享资料，引用请保留原作致谢。
