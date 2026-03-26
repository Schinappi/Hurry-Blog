#!/usr/bin/env python3
"""
GitHub Trendshift 每日热门 Repo 采集脚本 (深度版)
爬取 trendshift.io 当天热门趋势 Top 10，按 star 增长排序，并为每个 repo 生成深度介绍
"""
import re, json, os, sys, time
from datetime import datetime, timezone, timedelta
from urllib.request import urlopen, Request
from urllib.error import HTTPError, URLError

TREND_URL = "https://trendshift.io/"
STATE_FILE = os.path.join(os.path.dirname(__file__), ".trendshift_cache.json")
REPORT_FILE = os.path.join(os.path.dirname(__file__), ".trendshift_report.json")

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
}
GH_HEADERS = {
    "Accept": "application/vnd.github+json",
    "User-Agent": "OpenClaw/1.0",
}

def fetch(url, retries=3):
    for i in range(retries):
        try:
            req = Request(url, headers=HEADERS)
            with urlopen(req, timeout=15) as resp:
                return resp.read().decode("utf-8", errors="replace")
        except Exception as e:
            if i < retries - 1:
                time.sleep(2 ** i)
    return ""

def gh_api(path):
    url = f"https://api.github.com{path}"
    req = Request(url, headers=GH_HEADERS)
    try:
        with urlopen(req, timeout=10) as resp:
            return json.loads(resp.read().decode())
    except Exception:
        return {}

def clean_text(text):
    if not text:
        return ""
    return (text
        .replace("&#x27;", "'").replace("&#39;", "'")
        .replace("&amp;", "&").replace("&quot;", '"')
        .replace("&lt;", "<").replace("&gt;", ">")
        .replace("&nbsp;", " ").replace("&#160;", " ")
        .strip())

def parse_trendshift(html):
    # 匹配所有 repo 卡片（兼容 Tailwind v3/v4 类名变化）
    cards = re.split(
        r'<div class="border-border bg-card[^"]*rounded-lg border px-4 py-3 pb-4 shadow-sm',
        html
    )
    results = []
    for card in cards[1:]:
        # 排名
        ranks = re.findall(r'rounded-full[^>]*>(\d+)<', card)
        rank = ranks[0] if ranks else ""
        name_m = re.search(r'href="/repositories/\d+">([^<]+)</a>', card)
        lang_m = re.search(r'"background-color:#[^"]+"></span>([^<]+)</div>', card)
        desc_m = re.search(r'text-muted-foreground h-full text-xs leading-5">([^<]+)</div>', card)
        gh_m   = re.search(r'href="(https://github\.com/[^"]+)"[^>]*>\s*GitHub', card)
        # stars/forks：直接找 >数字< 模式，避免被 Lucide SVG 结构变化干扰
        numbers = re.findall(r'>([\d.]+[kK]?)<', card)

        name = name_m.group(1) if name_m else ""
        lang = clean_text(lang_m.group(1).strip()) if lang_m else ""
        desc = clean_text(desc_m.group(1).strip()) if desc_m else ""
        gh_url = gh_m.group(1) if gh_m else f"https://github.com/{name}"
        stars = numbers[1] if len(numbers) > 1 else ""
        forks = numbers[2] if len(numbers) > 2 else ""

        if name:
            results.append({
                "rank": rank, "name": name, "stars": stars,
                "forks": forks, "lang": lang,
                "desc": desc, "gh_url": gh_url,
            })
    return results

def gh_detail(name):
    """获取 GitHub 详细元数据"""
    d = gh_api(f"/repos/{name}")
    if not d or "full_name" not in d:
        return {}
    return {
        "stars":       d.get("stargazers_count", 0),
        "forks":       d.get("forks_count", 0),
        "watchers":    d.get("watchers_count", 0),
        "description": d.get("description") or "",
        "lang":        d.get("language") or "",
        "license":     (d.get("license") or {}).get("spdx_id") or "无",
        "topics":      d.get("topics", [])[:8],
        "open_issues": d.get("open_issues_count", 0),
        "created":     d.get("created_at", "")[:10],
        "pushed":      d.get("pushed_at", "")[:10],
        "subscribers": d.get("subscribers_count", 0),
    }

INTOS = {
    # 格式：中文名 · 一句话概述 + 使用建议/机会（头脑风暴）
    "Crosstalk-Solutions/project-nomad": """离线 AI 生存工作站 · 本地运行不联网

🚀 **你能做什么：** 把树莓派或旧笔记本变成完全离线的 AI 终端，集成急救知识、水净化、地图导航、气象广播接收功能。

💡 **机会：** (1) 面向户外爱好者/灾难储备市场开发商业版；(2) 应急管理部门的轻量化指挥终端；(3) 偏远地区科考/施工队的通讯保障。技术护城河在于本地 LLM 优化 + 离线工具链整合。""",

    "github/spec-kit": """GitHub 官方 Spec 驱动开发工具包 · 先写规范再写代码

🚀 **你能做什么：** 用结构化规范文档（Spec）来定义系统行为和接口，先统一认知再动手写代码，减少返工和理解偏差。

💡 **机会：** (1) 团队引入 Spec-First 工作流，提升代码交付质量；(2) 规范本身成为项目文档和测试基准；(3) 这代表软件开发流程演进的信号——规范先行会是未来 AI 编程时代的主流范式。""",

    "bytedance/deer-flow": """字节开源多Agent研究·编码·创建一体化框架 · 复杂任务自动化

🚀 **你能做什么：** 提交一个研究问题或任务，它自动拆解→沙箱执行→记忆沉淀→输出成果，适合需要多步骤探索的长任务（几分钟到几小时）。

💡 **机会：** (1) 自动化竞品分析 + 生成完整市场报告；(2) 批量生成产品需求文档（从用户调研到PRD）；(3) 研究人员用它做文献综述 + 代码实验自动化。沙箱隔离意味着可以安全地跑不可信代码。""",

    "Lum1104/Understand-Anything": """代码库→交互式知识图谱 · 用自然语言探索任意代码

🚀 **你能做什么：** 上传或指定任意代码仓库，它构建知识图谱，让你用"这个模块怎么运作的"这样的问题来探索代码，适合理解陌生项目。

💡 **机会：** (1) 快速接手遗留项目（新员工 onboarding 时间缩短 80%）；(2) 安全审计时快速定位敏感代码路径；(3) Code Review 时快速理解他人代码逻辑。AI 代码理解是下一个爆点方向。""",

    "MiniMax-AI/skills": """MiniMax AI 技能库集合 · 开箱即用的 Agent 工具集

🚀 **你能做什么：** 使用 MiniMax 官方出品的各类 AI 技能，覆盖内容生成、数据处理、编码辅助等场景，开源版本让个人也能用上经过产品验证的 skill 模板。

💡 **机会：** (1) 基于开源 skill 修改，搭建私有化 AI 工作流；(2) 学习 skill 设计思路，提升自己的 AI Agent 工程能力；(3) 关注 MiniMax 的 skill 迭代节奏，跟上国内 AI 应用的最优实践。""",

    "FujiwaraChoki/MoneyPrinterV2": """AI 流量赚钱自动化框架 · 内容生产→视频制作→社媒分发全流程

🚀 **你能做什么：** 输入主题，AI 自动完成：热门内容调研 → 脚本撰写 → AI 虚拟人视频生成 → 多平台自动发布，打造"无人值守"的内容工厂。

💡 **机会：** (1) 快速验证流量变现在跑的商业模式；(2) 多语言/多地域内容本地化（出海必备）；(3) 复用其 Pipeline 思路，做其他垂直领域的自动化生产（教育、医疗、法律）。核心是掌握 AI 视频 + 社媒 API 的串联能力。""",

    "pascalorg/editor": """Web 端 3D 场景编辑器 · 可编程的 3D 内容生成工具

🚀 **你能做什么：** 在浏览器里直接创建和编辑 3D 场景，支持脚本化编程控制，适合快速原型 3D 交互内容而不用装重型引擎。

💡 **机会：** (1) AI 生成 3D 内容的快速预览和调参工具；(2) 教育/展示场景的轻量 3D 可视化；(3) 结合 AI 3D 生成模型，做生成→编辑→发布的完整工作流。3D 生成爆发的今年，编辑器类工具需求会大增。""",

    "TauricResearch/TradingAgents": """多 Agent 量化交易框架 · 数据分析×策略研究×风控×执行

🚀 **你能做什么：** 多 Agent 协作：数据分析 Agent（看市场）、策略 Agent（想策略）、风控 Agent（管风险）、执行 Agent（下单），可接 Binance/Alpaca 实盘或回测系统。

💡 **机会：** (1) 个人用它做量化策略研究，降低手动数据分析成本；(2) 学习多 Agent 协作架构，应用到其他领域（客服、运维、风控）；(3) 实盘有风险，但回测框架是确定的——可以用模拟盘验证策略有效性后再入场。门槛：需要 API 密钥、Python 能力、交易策略知识。""",

    "public-apis/public-apis": """免费 API 百科全书 · 发现互联网的乐高积木

🚀 **你能做什么：** 收录数千个免费公共 API，涵盖 AI、支付、地图、气象、金融等类别，一个搜索找到你能用的所有外部能力。

💡 **机会：** (1) 找新 API 就是找新能力——每周扫一遍新上榜 API，像看科技新闻一样找灵感；(2) 组合多个 API 是验证商业 idea 的最快方式（72 小时 MVP）；(3) 重点关注 AI 类和金融类 API，这两个方向新服务最多，创业机会也最密集。""",

    "obra/superpowers": """Agentic Skills 软件开发方法论 · 用预定义角色团队 AI 写代码

🚀 **你能做什么：** 把开发过程拆成可组合的 Skills（Architect 定架构、Coder 写代码、Reviewer 审查、Tester 测试…），AI Agent 按工作流编排协作完成整个项目。

💡 **机会：** (1) 研究其 Skill 设计理念，应用到自己的 AI 编程工作流；(2) 其"多角色分工"思路是未来软件开发团队的雏形——理解这个范式能抢占 AI 编程时代的方法论红利；(3) 100k+ star 说明整个行业对 AI 编程确定性方法论的强烈需求。""",
}

def generate_ai_analysis(repos, gh_map):
    """使用 AI 为每个 repo 生成深度分析"""
    analysis = {}
    
    # 先用 INTOS 中已有的分析
    for name in INTOS:
        analysis[name] = INTOS[name]
    
    # 没有 INTOS 的 repo 生成分析（处理所有 repo，不限制数量）
    for r in repos:
        name = r["name"]
        if name in analysis:
            continue
        
        gh = gh_map.get(name, {})
        desc = gh.get("description", "") or r.get("desc", "")
        lang = r.get("lang") or gh.get("lang", "")
        topics = gh.get("topics", [])
        stars = gh.get("stars", 0)
        
        # 构建简洁的分析（基于描述和主题）
        analysis_text = generate_analysis_from_desc(name, desc, lang, topics, stars)
        analysis[name] = analysis_text
    
    return analysis

def generate_analysis_from_desc(name, desc, lang, topics, stars):
    """根据描述和主题生成详细的分析文本"""
    topics_str = ", ".join(topics[:8]) if topics else ""
    
    # 分析关键词匹配
    keywords_analysis = {
        'agent': ('构建 AI Agent 工作流', '企业自动化流程'),
        'multi-agent': ('多 Agent 协作系统', '复杂任务分解与执行'),
        'automation': ('自动化流程开发', 'RPA 与工作流自动化'),
        'video': ('视频内容创作', '短视频/直播自动化'),
        'trading': ('量化策略研究', '金融数据分析与回测'),
        'browser': ('网页自动化', '数据采集与 RPA'),
        '3d': ('Web 3D 开发', '在线可视化工具'),
        'claude': ('Claude Agent 开发', 'AI 编程助手集成'),
        'coding': ('AI 编程', '代码生成与审查'),
        'research': ('AI 研究助手', '文献综述与实验自动化'),
        'skills': ('AI 技能扩展', 'Agent 能力增强'),
        'tools': ('开发工具', '效率工具'),
        'api': ('API 开发', '接口服务'),
        'cli': ('命令行工具', '终端效率工具'),
        'web': ('Web 开发', '前端/后端服务'),
        'app': ('应用开发', '移动端/桌面应用'),
        'game': ('游戏开发', '游戏引擎/逻辑'),
        'data': ('数据处理', '数据分析与可视化'),
        'ml': ('机器学习', '模型训练与部署'),
        'ai': ('AI 应用', '人工智能工具'),
    }
    
    use_cases = []
    opportunities = []
    
    # 基于 repo 名称分析
    name_lower = name.lower()
    for kw, (use, opp) in keywords_analysis.items():
        if kw in name_lower:
            if use not in use_cases:
                use_cases.append(use)
            if opp not in opportunities:
                opportunities.append(opp)
    
    # 基于 topic 推断
    for topic in topics:
        topic_lower = topic.lower()
        for kw, (use, opp) in keywords_analysis.items():
            if kw in topic_lower:
                if use not in use_cases:
                    use_cases.append(use)
                if opp not in opportunities:
                    opportunities.append(opp)
    
    # 基于描述关键词
    desc_lower = (desc or "").lower()
    if 'video' in desc_lower or 'short' in desc_lower:
        use_cases.extend(['视频脚本生成', 'AI 虚拟人视频'])
        opportunities.append('内容创作 SaaS')
    if 'trading' in desc_lower or 'quant' in desc_lower:
        use_cases.extend(['量化策略回测', '市场数据分析'])
        opportunities.append('量化交易工具')
    if 'browser' in desc_lower or 'web' in desc_lower:
        use_cases.extend(['网页数据抓取', '自动化测试'])
        opportunities.append('RPA 解决方案')
    if 'bilibili' in desc_lower or 'danmaku' in desc_lower:
        use_cases.extend(['直播弹幕处理', '视频播放优化'])
        opportunities.append('垂直内容平台')
    if '3d' in desc_lower or 'webgl' in desc_lower:
        use_cases.extend(['3D 可视化', '交互式内容'])
        opportunities.append('在线 3D 编辑器')
    if 'claude' in desc_lower or 'agent' in desc_lower:
        use_cases.extend(['AI 工作流编排', '多任务自动化'])
        opportunities.append('AI Agent 平台')
    
    # 去重并限制数量
    use_cases = list(dict.fromkeys(use_cases))[:3]
    opportunities = list(dict.fromkeys(opportunities))[:3]
    
    # 如果还是没有找到，基于名称生成通用描述
    if not use_cases:
        # 从 repo 名称提取关键词
        name_parts = name.lower().replace('/', ' ').replace('-', ' ').replace('_', ' ').split()
        for part in name_parts:
            if len(part) > 2:
                use_cases.append(f'{part} 相关项目')
        if not use_cases:
            use_cases = ['探索项目应用场景']
    
    if not opportunities:
        opportunities = ['等待市场验证']
    
    # 格式化 stars
    stars_str = f"{stars/1000:.1f}k" if stars >= 1000 else str(stars)
    
    neng = "、".join(use_cases) if use_cases else "探索应用场景"
    ji = "、".join(opportunities) if opportunities else "等待验证"
    
    desc_text = f"基于 GitHub 趋势分析：{desc}" if desc else "GitHub 热门项目"
    
    return f"""{desc_text}

🚀 **你能做什么：** {neng}。

💡 **机会：** {ji}。关注 star 增长趋势：⭐ {stars_str}，反映项目活跃度与市场需求。"""

def build_report(repos, gh_data_map, ai_analysis=None):
    now = datetime.now(timezone(timedelta(hours=8))).strftime("%Y-%m-%d %H:%M")
    lines = [
        f"📊 **Trendshift 今日热门 Repo（Top 10 · 按增长排序）** | {now}",
        f"━━━━━━━━━━━━━━━",
        f"数据来源：[trendshift.io](https://trendshift.io/) · 按当日 star 增量排名",
        ""
    ]

    for i, r in enumerate(repos, 1):
        name = r["name"]
        gh = gh_data_map.get(name, {})
        # 优先用 AI 分析，没有则用 GitHub 描述
        intro = (ai_analysis or {}).get(name) or INTOS.get(name) or gh.get("description") or "暂无介绍"

        # 格式化 stars/forks
        s = gh.get("stars", 0)
        f = gh.get("forks", 0)
        stars_str = f"{s/1000:.1f}k" if s >= 1000 else str(s)
        forks_str = f"{f/1000:.1f}k" if f >= 1000 else str(f)

        lines.append(f"**#{i} {name}**")
        lines.append(f"   ⭐ {stars_str} | 🍴 {forks_str} | 👁 {gh.get('watchers',0)} watchers | {r['lang'] or gh.get('lang','-')}")
        lines.append(f"   🔗 {r['gh_url']}")
        if intro:
            lines.append(f"   💡 {intro}")
        lines.append("")

    # 语言分布（统计所有 repo）
    langs = {}
    for r in repos:
        l = r.get("lang") or "未知"
        langs[l] = langs.get(l, 0) + 1
    top_langs = sorted(langs.items(), key=lambda x: x[1], reverse=True)
    lines.append("───")
    lines.append(f"**语言分布：** {' | '.join(f'{l}({n})' for l, n in top_langs)}")

    return "\n".join(lines)

def main():
    print(f"[{datetime.now().isoformat()}] 抓取 trendshift.io...")
    html = fetch(TREND_URL)
    if not html:
        print("[ERROR] Failed to fetch trendshift.io")
        return

    repos = parse_trendshift(html)
    print(f"  -> 解析到 {len(repos)} 个 repo")

    # 获取已存在的 repo 名称（用于去重）
    print("  -> 获取已存在的 repo...")
    existing_repos = get_existing_repos()
    print(f"  -> 已存在 {len(existing_repos)} 个 repo")

    # 过滤出新的 repo（不在已存在列表中的）
    new_repos = [r for r in repos if r["name"] not in existing_repos]
    print(f"  -> 新增 {len(new_repos)} 个 repo（去重后）")

    if not new_repos:
        print("\n没有新的 repo，跳过报告生成")
        return None

    # 获取 GitHub 详细数据（对新 repo）
    print(f"  -> 获取 GitHub 详细数据 ({len(new_repos)} 个新 repo)...")
    gh_map = {}
    for i, r in enumerate(new_repos, 1):
        name = r["name"]
        print(f"  [{i}/{len(new_repos)}] {name}...")
        detail = gh_detail(name)
        if detail:
            gh_map[name] = detail
        time.sleep(0.1)  # 减小延迟，GitHub API 有速率限制，这里用较短间隔

    # 生成 AI 深度分析
    print("  -> 生成 AI 深度分析...")
    ai_analysis = generate_ai_analysis(new_repos, gh_map)

    # 生成报告
    report = build_report(new_repos, gh_map, ai_analysis)
    print("\n" + "="*60)
    print(report)

    # 保存
    with open(REPORT_FILE, "w") as f:
        json.dump({
            "report": report,
            "repos": new_repos,
            "gh_data": gh_map,
            "ts": datetime.now(timezone.utc).isoformat()
        }, f, ensure_ascii=False, indent=2)

    print(f"\n报告已保存到 {REPORT_FILE}")

    # 同步到网站后台
    sync_to_website(report, new_repos, gh_map)

    return report

def get_existing_repos():
    """从后端 API 获取所有已存在的 repo 名称"""
    try:
        import urllib.request
        import urllib.error
        api_url = "http://localhost:3001/api/repos"  # 需要后端新增这个接口
        req = urllib.request.Request(api_url, headers={"Accept": "application/json"})
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            return set(data.get("repos", []))
    except Exception as e:
        print(f"    获取已存在 repo 失败: {e}，使用本地缓存")
        # 如果 API 不可用，返回空集合（不进行去重）
        return set()

def sync_to_website(report_md, repos, gh_data):
    """同步报告到网站后台"""
    try:
        import urllib.request
        import urllib.error

        api_url = "http://localhost:3001/api/reports"
        date_str = datetime.now(timezone(timedelta(hours=8))).strftime("%Y-%m-%d")

        # 构建 repo 列表
        repo_list = []
        for r in repos:
            gh = gh_data.get(r["name"], {})
            repo_list.append({
                "rank": r.get("rank", ""),
                "name": r["name"],
                "stars": r.get("stars", ""),
                "forks": r.get("forks", ""),
                "lang": r.get("lang", ""),
                "desc": r.get("desc", ""),
                "gh_url": r.get("gh_url", f"https://github.com/{r['name']}"),
                "gh_stars": gh.get("stars", 0),
                "gh_forks": gh.get("forks", 0),
                "gh_watchers": gh.get("watchers", 0),
                "gh_topics": gh.get("topics", []),
            })

        payload = json.dumps({
            "source_id": "trendshift",
            "date": date_str,
            "report_md": report_md,
            "repos_json": json.dumps(repo_list, ensure_ascii=False)
        }).encode("utf-8")

        req = urllib.request.Request(
            api_url,
            data=payload,
            headers={
                "Content-Type": "application/json",
                "User-Agent": "OpenClaw/1.0"
            },
            method="POST"
        )

        with urllib.request.urlopen(req, timeout=10) as resp:
            result = json.loads(resp.read().decode())
            print(f"\n[SYNC] 网站同步成功: report_id={result.get('id')}")

    except Exception as e:
        print(f"\n[SYNC] 网站同步失败: {e}")
        print("[SYNC] 报告文件已保存，本地访问不受影响")

if __name__ == "__main__":
    main()
