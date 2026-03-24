#!/usr/bin/env python3
"""
GitHub New Repo Star 异常检测脚本
每天定时运行，检测新创建 repo 中的异常 star 增长曲线
"""
import json
import os
import sys
import time
import math
from datetime import datetime, timedelta, timezone
from urllib.request import urlopen, Request
from urllib.parse import urlencode

# ── 配置 ────────────────────────────────────────────────
STATE_FILE = os.path.join(os.path.dirname(__file__), ".star_tracker.json")

# ── GitHub API ────────────────────────────────────────────
GITHUB_API = "https://api.github.com"

def github_get(path, retries=5):
    headers = {"Accept": "application/vnd.github+json",
               "User-Agent": "OpenClaw-Star-Tracker/1.0"}
    if token := os.environ.get("GITHUB_TOKEN"):
        headers["Authorization"] = f"Bearer {token}"
    for attempt in range(retries):
        try:
            req = Request(GITHUB_API + path, headers=headers)
            with urlopen(req, timeout=20) as resp:
                return json.loads(resp.read().decode())
        except Exception as e:
            print(f"[WARN] Attempt {attempt+1} failed: {e}", file=sys.stderr)
            time.sleep(2 ** attempt)
    return {}

# ── 工具函数 ──────────────────────────────────────────────
def utcnow():
    return datetime.now(timezone.utc)

def fetch_new_repos(days=1, per_page=100):
    """获取最近 N 天创建的 repo（按 star 数降序，只拉第一页 100 条）"""
    since = (utcnow() - timedelta(days=days)).strftime("%Y-%m-%d")
    url = (f"/search/repositories"
           f"?q=created:>{since}&sort=stars&order=desc&per_page={per_page}")
    try:
        data = github_get(url, retries=5)
        return data.get("items", [])
    except Exception as e:
        print(f"[ERROR] fetch_new_repos failed: {e}", file=sys.stderr)
        return []

def load_state():
    if os.path.exists(STATE_FILE):
        try:
            with open(STATE_FILE) as f:
                return json.load(f)
        except Exception:
            return {}
    return {}

def save_state(state):
    with open(STATE_FILE, "w") as f:
        json.dump(state, f, ensure_ascii=False, indent=2)

def calc_score(stars, age_h, star_gain=0, growth_rate=0):
    """
    计算异常分
    - 有历史（增量检测）：增量 + 增长率加权
    - 无历史（密度检测）：star/age 密度，6h 内密度 > 1⭐/h 视为高增长
    """
    if star_gain > 0 or growth_rate > 0:
        # 有增量的跟踪中 repo
        return star_gain * 3 + growth_rate * 10, f"+{star_gain}⭐ (+{growth_rate:.1f}/h)"
    elif age_h <= 6:
        # 6h 内新 repo：高密度（>1⭐/h）= 异常
        density = stars / age_h
        if density >= 2:
            return stars * 5, f"🔥 {stars}⭐ 高密度 ({density:.1f}/h)"
        elif density >= 1:
            return stars * 3, f"⚠️ {stars}⭐ 活跃新 ({density:.1f}/h)"
        elif stars >= 10:
            return stars * 1.5, f"{stars}⭐ 新 repo"
    elif age_h <= 24:
        # 1天内：>3⭐/h 视为异常
        density = stars / age_h
        if density >= 3:
            return stars * 4, f"🔥 {stars}⭐ 高密度 ({density:.1f}/h)"
        elif density >= 1:
            return stars * 2, f"⚠️ {stars}⭐ 活跃 ({density:.1f}/h)"
        elif stars >= 20:
            return stars * 1.5, f"{stars}⭐ 热门新"
    elif stars >= 50:
        return stars * 1.5, f"{stars}⭐ 爆火新"
    return 0, ""

def detect_anomalies(prev, current):
    """
    异常检测：
    - 有历史记录：比较 star 增量
    - 无历史：直接用 star 密度检测
    返回按 score 降序的列表
    """
    results = []
    for repo in current:
        rid       = str(repo["id"])
        stars     = repo.get("stargazers_count", 0)
        created   = repo.get("created_at", "")[:10]
        full_name = repo.get("full_name", "")
        desc      = repo.get("description") or "（无描述）"
        lang      = repo.get("language") or "-"
        url       = repo.get("html_url", "")

        # 计算 repo 年龄（小时）
        try:
            created_dt = datetime.fromisoformat(created + "T00:00:00+00:00")
            age_h = max((utcnow() - created_dt).total_seconds() / 3600, 0.5)
        except Exception:
            age_h = 0.5

        prev_entry = prev.get(rid)
        if prev_entry:
            prev_stars  = prev_entry.get("stars", 0)
            star_gain   = stars - prev_stars
            growth_rate = star_gain / age_h if age_h > 0 else 0
        else:
            prev_stars = star_gain = growth_rate = 0

        score, label = calc_score(stars, age_h, star_gain, growth_rate)

        if score >= 10:
            results.append({
                "name": full_name,
                "desc": desc,
                "lang": lang,
                "url": url,
                "stars": stars,
                "age_h": round(age_h, 1),
                "score": round(score, 1),
                "label": label,
                "has_history": prev_entry is not None,
            })

    results.sort(key=lambda x: x["score"], reverse=True)
    return results[:15]

def build_report(anomalies, created_days=1):
    if not anomalies:
        return None

    now_str = utcnow().strftime("%Y-%m-%d %H:%M UTC")
    lines = [
        f"🔭 **GitHub New Repo 异常 Star 监控** | {now_str}",
        f"━━━━━━━━━━━━━━━",
        f"📅 统计窗口：最近 {created_days} 天新 repo | 检出 **{len(anomalies)}** 个异常",
        ""
    ]

    for i, r in enumerate(anomalies, 1):
        icon = "📈" if r["has_history"] else "🆕"
        lines.append(f"**{i}. {icon} {r['name']}**")
        lines.append(f"   📌 {r['desc']}")
        lines.append(f"   {r['label']} | {r['lang']} | {r['url']}")
        lines.append("")

    lines.append("───")
    lines.append("_🔥 高密度 / ⚠️ 活跃新 / 📈 增量检测_")
    return "\n".join(lines)

def main():
    print(f"[{utcnow().isoformat()}] 开始检测 GitHub 新 repo star 异常...")

    # 1. 拉取最近 1 天的新 repo
    print("  -> 获取最近 1 天新 repo...")
    repos = fetch_new_repos(days=1)
    print(f"  -> 共获取 {len(repos)} 个 repo")

    if not repos:
        print("  -> API 返回为空，跳过")
        return

    # 2. 加载历史状态（用于增量检测）
    prev_state = load_state()

    # 3. 异常检测
    anomalies = detect_anomalies(prev_state, repos)

    # 4. 打印 Top 5（调试用）
    top5 = sorted(repos, key=lambda x: x.get("stargazers_count", 0), reverse=True)[:5]
    print("  -> Top 5 by stars:")
    for r in top5:
        print(f"     [{r.get('stargazers_count',0)}⭐] {r.get('full_name','?')} - created:{r.get('created_at','')[:10]}")

    if anomalies:
        print(f"  -> 检测到 {len(anomalies)} 个异常：")
        for r in anomalies[:5]:
            print(f"     [{r['score']}] {r['name']} - {r['label']}")
    else:
        print("  -> 未检测到异常 star 曲线（正常，新 repo star 普遍较少）")

    # 5. 保存当前快照（用于下次增量对比）
    current_state = {
        str(r["id"]): {
            "stars": r.get("stargazers_count", 0),
            "ts": utcnow().isoformat(),
            "name": r.get("name", ""),
            "full_name": r.get("full_name", ""),
            "url": r.get("html_url", ""),
        }
        for r in repos
    }
    save_state(current_state)

    # 6. 生成报告
    report = build_report(anomalies)
    if report:
        print("\n" + "="*40)
        print(report)

    # 7. 保存 JSON 供外部使用
    output = {"anomalies": anomalies, "report": report, "ts": utcnow().isoformat()}
    out_path = os.path.join(os.path.dirname(__file__), ".last_report.json")
    with open(out_path, "w") as f:
        json.dump(output, f, ensure_ascii=False, indent=2)

    print(f"\n报告已保存到 {out_path}")
    return output

if __name__ == "__main__":
    main()
