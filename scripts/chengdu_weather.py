#!/usr/bin/env python3
"""
成都天气查询脚本
每天早上自动发送成都当日天气和风级
"""
import urllib.request
import json
import sys

def get_weather():
    city = "Chengdu"
    try:
        # 使用 wttr.in API 获取天气
        url = f"https://wttr.in/{city}?format=j1&lang=zh"
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode("utf-8"))

        # 解析数据
        current = data["current_condition"][0]
        temp_c = current["temp_C"]          # 温度（℃）
        weather_desc = current["weatherDesc"][0]["value"]  # 天气描述
        humidity = current["humidity"]      # 湿度
        wind_speed = current["windspeedKmph"]  # 风速 (km/h)
        wind_dir = current["winddir16Point"]   # 风向
        wind_desc = current["weatherDesc"][0]["value"]

        # 获取体感温度和能见度
        feels_like = current["FeelsLikeC"]
        visibility = current["visibility"]

        # 格式化输出
        output = f"""🌤️ 成都今日天气
━━━━━━━━━━━━━━━
📍 城市：成都
🌡️ 温度：{temp_c}°C（体感 {feels_like}°C）
🌥️ 天气：{weather_desc}
💧 湿度：{humidity}%
🌬️ 风速：{wind_speed} km/h
🧭 风向：{wind_dir}
👁️ 能见度：{visibility} km"""

        print(output)

    except Exception as e:
        print(f"获取天气失败: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    get_weather()
