#!/usr/bin/env python3
"""
处理抓取的数据 → 生成站点用的 JSON
- 转换 schema：dict → array + 加扩展字段
- 拆分 meta / credits / dungeon_materials
- 输出到 ../data/
"""
import json
import os
from datetime import datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(os.path.expanduser('~/.hermes/wlm-synthe-wiki'))
DST = os.path.join(ROOT, 'data')

# 扩展字段默认值（L1 预留）
def extend(item):
    return {
        **item,
        'id': f"{item['name']}|Lv{item['level']}|{item['type']}",
        # === 扩展字段（后续往这里补内容用）===
        'images': [],              # 装备图鉴 URL 列表
        'notes': '',               # 自由文本备注
        'tags': [],                # 自定义标签：["毕业装", "PVP推荐", ...]
        'recommendedFor': [],      # 推荐职业/场景：["刺客", "PVE"]
        'tierList': '',            # 评级：T1 / T2 / T3 / T4 / T5
        'history': [],             # 版本变更：[{date, change}]
        'lastUpdated': '2026-06-16',
    }

def main():
    os.makedirs(DST, exist_ok=True)

    # 1) items.json — 1248 物品数组
    with open(os.path.join(SRC, 'processed/by_name.json')) as f:
        by_name = json.load(f)
    items = [extend(v) for v in by_name.values()]
    items.sort(key=lambda x: (-x['level'], x['name'], x['type']))
    with open(os.path.join(DST, 'items.json'), 'w', encoding='utf-8') as f:
        json.dump(items, f, ensure_ascii=False, separators=(',', ':'))
    print(f'items.json: {len(items)} items, {os.path.getsize(os.path.join(DST, "items.json"))/1024:.0f}KB')

    # 2) meta.json — 站点元信息
    with open(os.path.join(SRC, 'processed/index.json')) as f:
        idx = json.load(f)
    meta = {
        'siteName': '飘流幻境M·新炼金百科',
        'siteNameEn': 'DriftM Alchemy Wiki',
        'version': idx['meta']['version'],
        'author': idx['meta']['author'],
        'sourceUrl': idx['meta']['source_url'],
        'forkedFrom': idx['meta']['source_url'],
        'totalItems': len(items),
        'totalDungeonMats': idx['meta']['total_dungeon_mats'],
        'typeCounts': idx['meta']['type_counts'],
        'recipeSourceTags': idx['meta']['recipe_source_tags'],
        'allRecipeSources': idx['meta']['all_recipe_sources'],
        'bookTags': idx['meta']['book_tags'],
        'lastBuild': datetime.now().isoformat(timespec='seconds'),
    }
    with open(os.path.join(DST, 'meta.json'), 'w', encoding='utf-8') as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)
    print(f'meta.json: {os.path.getsize(os.path.join(DST, "meta.json"))}B')

    # 3) dungeon_materials.json — 43 副本产出物（装备）
    #    dungeon_sources.json — 从每条 sources 字段拍平去重得到的真副本名（用于合成树）
    dungeon = idx.get('dungeon_materials', [])
    with open(os.path.join(DST, 'dungeon_materials.json'), 'w', encoding='utf-8') as f:
        json.dump(dungeon, f, ensure_ascii=False, indent=2)
    print(f'dungeon_materials.json: {len(dungeon)} 副本产出装备, {os.path.getsize(os.path.join(DST, "dungeon_materials.json"))}B')

    # 真副本名 = 所有 items.sources 拍平去重
    sources = []
    for d in dungeon:
        for s in (d.get('sources') or []):
            if s and s not in sources:
                sources.append(s)
    with open(os.path.join(DST, 'dungeon_sources.json'), 'w', encoding='utf-8') as f:
        json.dump(sources, f, ensure_ascii=False, indent=2)
    print(f'dungeon_sources.json: {len(sources)} 真副本名, {os.path.getsize(os.path.join(DST, "dungeon_sources.json"))}B')

    # 4) reverse_index.json — 634 材料 → 用它的装备
    with open(os.path.join(SRC, 'processed/reverse_material_index.json')) as f:
        rev = json.load(f)
    with open(os.path.join(DST, 'reverse_index.json'), 'w', encoding='utf-8') as f:
        json.dump(rev, f, ensure_ascii=False, separators=(',', ':'))
    print(f'reverse_index.json: {len(rev)} materials, {os.path.getsize(os.path.join(DST, "reverse_index.json"))/1024:.0f}KB')

    # 5) credits.json — 鸣谢页数据
    credits = {
        'sources': idx['meta']['all_recipe_sources'],
        'recipeSourceCounts': idx['meta']['recipe_source_tags'],
        'bookTags': idx['meta']['book_tags'],
        'originalSite': {
            'name': '飘流幻境M·新炼金百科',
            'author': idx['meta']['author'],
            'url': idx['meta']['source_url'],
            'version': idx['meta']['version'],
        },
        'dataSource': '本站在原作基础上于 2026-06-15 全量抓取，开放为社区共享版本',
    }
    with open(os.path.join(DST, 'credits.json'), 'w', encoding='utf-8') as f:
        json.dump(credits, f, ensure_ascii=False, indent=2)
    print(f'credits.json: {os.path.getsize(os.path.join(DST, "credits.json"))}B')

    print('\nAll data files generated.')

if __name__ == '__main__':
    main()
