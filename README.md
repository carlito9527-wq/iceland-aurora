# 冰岛极光观测 + 行车安全 · Iceland aurora watch + road safety

两个单页面的小工具，冬季在冰岛自驾时用。Two single-page dashboards for a winter road trip in Iceland.

## 极光观测 · Aurora (`index.html`)

实时空间天气（Kp、Bz、太阳风、极光概率）加上冰岛 12 个地点未来 6 晚的云量和天黑时间，给出 0–100 的观测指数。

Live space weather plus cloud cover and darkness for 12 spots over the next 6 nights.

## 行车安全 · Road safety (`road.html`)

沿途监控点的逐小时风、雪、吹雪、结冰预报，气象站实测阵风和路面温度，公路局官方路况和气象局预警。

Hourly wind / snow / blowing-snow / ice forecast along the route, live station gusts and road temperature, official road conditions and weather warnings.

官方路况和预警的接口不允许网页直接读取，所以由 `tools/collect.mjs` 定时采集，结果放在 `data` 分支的 `road.json`。
The official feeds cannot be read from a browser, so `tools/collect.mjs` collects them on a schedule into `road.json` on the `data` branch.

## 数据来源 · Data

[NOAA SWPC](https://www.swpc.noaa.gov/) · [Open-Meteo](https://open-meteo.com/) · [Icelandic Met Office](https://en.vedur.is/) · [Vegagerðin / umferdin.is](https://umferdin.is/en) · [MeteoAlarm](https://meteoalarm.org/)

观测指数和风险等级都是经验估算，不是保证；出发前以官方路况为准。
The index and risk levels are heuristics, not guarantees; always check official road conditions before driving.
