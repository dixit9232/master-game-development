---
name: dsh-game-assets
description: 找「免费可商用」的游戏素材并做许可证核验：2D 精灵/3D 模型/UI/音效/音乐/字体/图标，先判 CC0、CC-BY、GPL、NC 再下载，附素材源索引、按类型反查表、CREDITS 留痕规范与可执行核验脚本。
whenToUse: 用户要为游戏或 App 找美术、音效、音乐、字体、图标素材；问「这个素材能不能商用 / 要不要署名」；要把素材落进项目并保留许可证证据；要盘查项目里已有素材的合规性。
---

# 游戏素材采购（免费可商用）

核心判断：**素材的默认状态是「保留所有权利」。** 没有 LICENSE 文件、没有条款页，就是不能商用。"免费下载" 只表示不要钱，不表示能用。

## 0. 三条铁律

1. **先判证，再下载。** 下载链接旁没写许可的，按不可商用处理，直到找到条款原文。
2. **代码许可 ≠ 素材许可。** MIT 的模板里混着 Asset Store 付费美术是常态；模板合规不代表它的 `assets/` 合规。
3. **每份素材都要留证据。** `LICENSE` 原件 + `CREDITS.md` 一行（含下载日期）。许可会变，日期就是证据。

## 1. 许可证速判（看这个就够）

| 看到 | 结论 | 动作 |
|---|---|---|
| CC0 / Public Domain / 公有领域 | ✅ 随便用，免署名，可再分发 | 直接用 |
| CC BY 2/3/4.0 | ✅ 可商用，**必须署名** | 记 CREDITS，游戏内放致谢页 |
| MIT / Apache-2.0 / BSD / Zlib / OFL | ✅ 可商用 | 保留 LICENSE 原文 |
| 作者自有声明 "free for commercial use, no credit required" | ✅ 可商用 | **截图存证**（条款会变） |
| CC BY-SA | ⛔ 同协议传染 | 闭源项目放弃 |
| CC BY-NC / ND | ⛔ 禁商用 / 禁改编 | 放弃 |
| GPL-2/3 / AGPL | ⛔ 传染 | 放弃 |
| NOASSERTION / 无 LICENSE / 只有 "All rights reserved" | ⛔ 默认保留所有权利 | 放弃，除非作者邮件授权 |

边界要分清：`CC0`（放弃权利）＞ `自有宽松许可`（可商用但有"不许转售素材本身"这类限制）＞ `CC-BY`（署名）＞ `CC-BY-SA`（传染）＞ `NC/ND`（废）＞ 无声明（废）。

## 2. 反查表：我要什么去哪

| 我需要 | 首选（免署名） | 备选（需署名/逐项核） |
|---|---|---|
| 2D 像素精灵、图块 | Kenney、0x72 DungeonTileset II | itch.io 免费包、OpenGameArt |
| 2D 卡通风、矢量 | Kenney | OpenGameArt、game-icons.net（图标） |
| 3D 低模角色/场景 | Quaternius、Kenney 3D、KayKit | Poly Pizza、Sketchfab（筛 CC0） |
| PBR 材质、HDRI 环境 | Poly Haven、ambientCG | — |
| 人形角色 + 动作动画 | Mixamo（不能转售原始文件） | Quaternius 动画包 |
| UI 套件 / 按钮 / 面板 | Kenney UI Pack | — |
| 游戏图标（技能/物品） | — | game-icons.net（CC BY 3.0，必须署名） |
| 音效 | Sonniss GDC 包、Kenney Audio | Freesound（筛 CC0）、jsfxr/Bfxr 自生成 |
| 背景音乐 | FreePD（CC0） | Incompetech（CC BY）、Pixabay/Mixkit |
| 中文字体 | Fusion Pixel / Ark Pixel（像素，OFL）、思源黑体（OFL） | 阿里巴巴普惠体、HarmonyOS Sans、OPPO Sans（各家声明免费商用） |
| 英文字体 | Google Fonts（OFL） | — |

完整源清单、各站条款原文摘录、待复核项见 `references/sources.md`。

## 3. 核验脚本（本机可直接跑）

```bash
S="$DSH_HOME/skills/dsh-game-assets/scripts/asset_license.py"
python3 "$S" repo KenneyNL/Starter-Kit-Match-3 Maaack/Godot-Game-Template    # GitHub 仓库 → spdx 判定
python3 "$S" url https://kenney.nl/support https://ambientcg.com/view?type=Terms  # 抓条款页 → 摘许可原句 + 判定
python3 "$S" verdict "CC BY-SA 3.0"                                        # 单个许可字符串速判
python3 "$S" scan <项目目录>                                                # 盘点哪些素材目录缺 LICENSE/CREDITS
python3 "$S" init <项目目录>                                                # 建 assets/ 与 CREDITS.md 模板
```

判定输出四种：`✅ 免署名可商用`、`✅ 可商用但必须署名`、`⛔ 禁止商用/传染`、`❓ 无信号需人工`。**脚本只负责收证据，最后一句话永远以条款原文为准。**

本机实测的坑（2026-11-30）：

- `web_fetch` 工具可能因多 provider 未指定而报错 → 改用 `bash` + `python3 urllib`。
- `raw.githubusercontent.com` 解析不到 → 读 GitHub 内容走 `api.github.com`（`repos/<r>/readme` 返回 base64）。
- `/tmp` 不可写 → 临时文件写当前工作目录。
- `itch.io`、`freesound.org`、`sonniss.com`、`mixamo` 帮助页可能直接断连（`Errno 103 / 403`）→ 这类站别反复重试，改用搜索看第三方许可核查页，结论标 `❓ 待人工确认`，不要凭印象写"可商用"。
- 页脚的 "All rights reserved" 是版权声明不是许可；脚本已排除它压过 CC0 的误判。

## 4. 落地规范

```
<项目>/
├─ assets/
│  ├─ kenney/tiny-dungeon/{*.png, LICENSE.txt}      # 一个素材包一个目录，许可文件跟包走
│  └─ quaternius/characters/{*.glb, License.txt}
├─ CREDITS.md                                        # 全量来源表（脚本 init 生成）
└─ ...
```

- **目录名带来源**：`assets/<站点>/<包名>/`，以后查来源不用翻历史。
- **CREDITS.md 每行必含**：素材名、路径、来源 URL、作者、许可、是否需署名、**下载日期**、备注。
- **需要署名的**（CC-BY / OFL 字体的保留声明）在游戏里要有「制作人员/致谢」页，把 CREDITS 里 `需署名=是` 的行渲染出来。
- 先 `scan` 再交付：有素材没许可证的目录一个都不该留。

## 5. 红线清单

- ⛔ `NC`（非商业）、`ND`（禁改编）、`GPL/AGPL`、`CC-BY-SA`、无声明 → 一律不碰。
- ⛔ **中文商业字体**：微软雅黑、方正、汉仪、以及大量"免费下载"字体都是**个人使用免费**，商用要授权。只用 OFL 或官方声明免费商用的。
- ⛔ **itch.io / OpenGameArt 的打包素材**：同包内文件许可可能不同，逐文件看；聚合页写着 "CC0" 不等于包内每一项都 CC0。
- ⛔ **Mixamo**：可用于商业游戏、免署名，但**不能把原始模型/动画当素材再分发或转售**；且需 Adobe 账号，条款会变。
- ⛔ **模板仓库里的美术**：Unity Asset Store 素材禁止再分发；DOTween 这类插件的商用授权要单独买。
- ⛔ **AI 生成素材**：看生成平台的商用条款与输出归属，别默认 "AI 生成=免费"。
- ⚠️ **图标/贴图里出现的商标、可识别人物**：素材许可不覆盖肖像权与商标权。

## 6. 组合配方（开箱即用）

- **2D 像素平台/肉鸽**：Kenney 地形角色 + 0x72 地牢 + Fusion Pixel 字体（OFL）+ Bfxr 音效 → 全免署名或 OFL，可直接上架。
- **3D 小游戏**：Quaternius 角色 + Kenney 3D 道具 + Poly Haven HDRI/材质 + Mixamo 动画 → 前三者免署名。
- **有氛围的 Demo**：ambientCG 材质 + Poly Haven HDRI + Sonniss 音效包 → 足够撑起一个像样的 trailer。
- **中文界面**：思源黑体/阿里巴巴普惠体 + Kenney UI Pack + game-icons.net（记得署名）。

## 7. 交付前 checklist

- [ ] 每个素材包目录里有 LICENSE 原件
- [ ] CREDITS.md 每行有来源 URL 和下载日期
- [ ] `scan` 结果：无「有素材但无许可证」的目录
- [ ] 需署名素材的文案已进游戏内致谢页
- [ ] 没有 NC / ND / GPL / AGPL / CC-BY-SA / 无声明 素材
- [ ] 商标、肖像、真实品牌没混进去

## 8. 自测（改过脚本/条款后跑一遍）

```bash
S="$DSH_HOME/skills/dsh-game-assets/scripts/asset_license.py"
python3 "$S" verdict "CC0 1.0"            # 期望 ✅ 免署名可商用
python3 "$S" verdict "CC BY-NC 4.0"       # 期望 ⛔ 禁止商用
python3 "$S" verdict "All rights reserved" # 期望 ⛔ 保留所有权利
python3 "$S" repo KenneyNL/Starter-Kit-Match-3   # 期望 ✅ spdx=MIT
python3 "$S" url https://kenney.nl/support        # 期望 ✅ + 打印 CC0 原句
python3 "$S" scan .                               # 在素材项目里：列出缺 LICENSE 的目录
```

若 `url` 子命令在某个站点失败，不是脚本坏了，是站点挡爬：把该站记进第 3 节的「坑」，结论标 `❓`。
