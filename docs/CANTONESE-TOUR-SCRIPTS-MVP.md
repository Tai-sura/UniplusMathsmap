# 《一個點嘅旅程》V5.11（Rev 4）雙語雙軌語音導覽講稿及發音詞庫

> **規格狀態**：**V5.11 Rev 4**（7 站 × 2 軌 = **14 段獨立 MP3 / 44 幕逐幕拼接**，已整合至 `audio/manifest.json`；總計 **8.733 MB**，響度 **-20.53 至 -20.46 LUFS**）  
> **製作引擎**：MiniMax `speech-2.8-hd`（`t2a_v2`）＋ 本地原生 DSP 響度母帶管線（`libsoxr` ＋ ITU-R BS.1770-4 ＋ `libmp3lame` ＋ `libmpg123`）  
> **唯一定義源（SSOT）**：所有導覽結構、聲線參數、發音詞典及講稿均與 [`scripts/voice_manifest.json`](../scripts/voice_manifest.json) 及實測 [`audio/manifest.json`](../audio/manifest.json) 逐字同步（舊版 V2.5 `tutor_zh/*` 及 `07-s7`–`09-s9` 音軌已於 V5.11 退役）。

---

## 一、雙軌聲線配置與音訊母帶標準

本版本採用男女聲中英雙軌分工，每站按 `cueGapSec = 0.35s` 逐幕獨立合成、響度歸一化後拼接，確保字幕、動畫 tween 與實際 `audio.currentTime` 毫秒級對齊：

| 音軌 Track | 輸出路徑 | 角色定位 | MiniMax `voice_id` | 語速 `speed` | `language_boost` |
|---|---|---|---|---:|---|
| `tour_zh` | `audio/tour_zh/00-s0.mp3` – `06-s6.mp3` | 主導覽旁白（粵語女聲） | `Cantonese_ProfessionalHost（F)` | `1.02` | `Chinese,Yue` |
| `tour_en` | `audio/tour_en/00-s0.mp3` – `06-s6.mp3` | Main Guided Narration (English Male) | `English_WiseScholar` | `1.00` | `English` |

### 母帶與驗證契約（Audio-Master Contract）

- **取樣率 / 位元率 / 聲道**：統一輸出 **48 kHz / 128 kbps / Mono (CBR)** MP3。
- **目標響度與峰值保護**：依 **ITU-R BS.1770-4** K-加權閘控量度並歸一化至 **−20.5 LUFS**（實測落於 **-20.53 至 -20.46 LUFS**，峰值上限 **−1.5 dBFS**），編碼後由 `libmpg123` 重解碼覆測，容差帶 **[−21.2, −19.8] LUFS**。
- **Scheme A v2 音字分軌**：`subtitle` 保留準確數學符號與 `[[...]]` 關鍵字高亮；`ttsInput` 全面轉化為自然香港口語及全寫讀法，**嚴禁出現原始數學／Unicode 符號**（`≥ ≤ ≠ ⊥ ⇒ → ² ³ ˣ ₁ ₂ ′ × − Δ | ∞ ± △ ° $ / _`），粵語子句控制於 **18 字以內**（實測最長 **15 字**）。
- **Audio-Master `blob:` 預載同步**：前端 [`TourAudioEngine`](../src/tourAudioEngine.js) 透過 `blob:` URL 預載，並以 `audio/manifest.json` 的逐幕 `cuesTiming`（`tStart` / `tEnd`）同步驅動 [`src/tourTimeline.js`](../src/tourTimeline.js)。

---

## 二、HKDSE 數學粵語／英語發音校對詞庫

### 2.1 `pronunciationDict` 合成字典設定

| 語言 | Dict Rule (`pronunciation_dict.tone`) | 用途說明 |
|---|---|---|
| 粵語 (`zhTone`) | `Euler/歐拉` | 統一歐拉線（Euler line）中文譯名發音 |
| 粵語 (`zhTone`) | `Delta/Delta` | 保持判別式 Δ 在港式課堂習慣下自然讀作「Delta」 |
| 英語 (`enTone`) | `DSE/D S E` | 避免英文模型把 DSE 連讀成單音節字 |
| 英語 (`enTone`) | `HKDSE/H K D S E` | 強制逐字母清晰拼讀 HKDSE |

### 2.2 講稿撰寫與術語規範（口語避雷清單）

| 類別 | 畫面公式／常見寫法 | `ttsInput` 口語處理 | 避雷原因 |
|---|---|---|---|
| 數據單位 | `10 GB`、`GB` | `十 G B`、`每 G B`（英文讀 `gigabytes`） | 加空格避免中英連音吞字 |
| 變數與坐標點 | `x`、`P₁, P₂`、`P′`、`x = k` | `用量 x`、`點 P 一`、`點 P 二`、`點 P 撇`、`x 等於 k` | 用中文字詞包裹單一拉丁字母，防聲調飄移 |
| 乘積與斜率 | `m₁ × m₂ = −1`、`1/2`、`−0.5` | `斜率 m 一乘以 m 二，必須等於負一`、`二分一`、`負零點五` | 清除 `×`、`−`、`/`、`₁`、`₂` 等無法直讀符號 |
| 冪次與係數 | `2x² + 2y²`、`3·2ˣ` | `二 x 平方，加二 y 平方`、`三乘二嘅 x 次方` | 清除上標 `²`、`ˣ` 與點乘符號 |
| 領域限定詞 | `0 < x < 12`、`x ≥ 0`、`> 0` | `大過或等於十二`、`大過或等於零`、`嚴格大於零` | 避免比較符號於不同 TTS 系統出現跳字 |
| 對數與判別式 | `log-log`、`log_b(k)`、`Δ = 0` | `雙對數`、`底數嘅 c 次方`、`判別式 Delta 等於零` | 口語化區分基數、真數與截距關係 |
| 公開試用語 | 常見錯誤／失分提醒 | 統一使用「失分」「高危失分位」 | 避免使用不自然的同義誤譯用字 |

### 2.3 V5.11 粵語／英語雙輪 ASR 核對詞庫與口語避雷補錄

| 語言 | 術語／原寫法 | 粵拼／核對重點 | V5.11 Rev 2 處理與避雷原因 |
|---|---|---|---|
| 粵語 | `斜率` | `ce3 leot2`（防誤讀「邪率」`ce4 leot2`） | 低優先覆核項（次輪轉寫正確）。留意 MiniMax `pronunciation_dict.tone` 為普通話拼音介面，不填入粵拼以免觸發 API 異常；以自然粵語上下文及雙輪人工耳審把關 |
| 粵語 | `半徑`、`負`、`相切`、`圓心` | `bun3 ging3`、`fu6`、`soeng1 cit3`、`jyun4 sam1` | 低優先覆核記錄：首輪轉寫偶有近音（如「半勁／富」），次輪已恢復正確，保留作人工耳審抽查詞 |
| 粵語 | `橫行六，上行八` | `行` 多音（`haang4` vs `hang4`） | 避開「橫行」成語及多音字風險，一律改用無多音寫法「打橫相隔六，打直相隔八」 |
| 粵語 | `再搵下`／`搵到`／`搵出` | `搵` `wan2` 易連音吞字 | MiniMax 粵語女聲在 `再搵下／搵到／搵出` 處易聽成「災下」或漏字，系統性改用清晰動詞「睇下／標出／計出」 |
| 粵語 | `垂心 H` | `seoi4 sam1`（防誤聽「水深」`seoi2 sam1`） | 配「三條垂直高線」語境定調，並以逗號隔離單字母讀作「標出垂心，H」 |
| 粵語 | `同外心 O` | `ngoi6 sam1`（防吞 `ng-` 變「愛心」`oi3 sam1`） | 「同外」受 `-ng + ng-` 連音影響導致聲母脫落，改寫為「同埋，外心，O，呢三點」強制斷開停頓 |
| 粵語 | 單字母 `O 呢`、`內心 I` | 防止尾音黏連（`稿`）或 `I` 變 `E` | 採單字母隔離規範：「穿過圓心，點 O，會點呢」「標出內心，I，二，二」 |
| 粵語 | `記實`／`必考陷阱` | `gei3 sat6`（易近「其實」）；`haau2` 含糊 | 改用更直白且聲母辨識度高之「記住」及「經典考試陷阱」 |
| 英語 | `incircle` | 防誤聽為 `encircle` | 兩輪轉寫均寫成 `encircle`，語音稿改讀 `inscribed circle`；畫面字幕保留 `[[inscribed circle]] (incircle)` 兼顧術語對照 |
| 粵語 | `相切`／`切點` | `cit3`（防誤讀 `cai3`「切開」） | `ttsInput` 改寫同音無多音字 `相設`／`設點`（字幕保留 `相切`／`切點`） |
| 粵語 | `直徑喇` | 句尾 `喇` 接名詞後誤讀 `laa2`/`laan5`「懶」 | 省去語氣詞 `喇`，改收尾為「呢隻圓嘅直徑。」 |
| 粵語 | `沿圓周點郁` | 文言「沿圓周」接口語「點郁」造成逐字停頓 | 改用流暢自然口語「喺個圓上面點樣郁」（字幕保留簡潔寫法） |
| 粵語 | `重心，G，` | 單字母 `G` 被雙逗號夾住易誤讀為粵音「基」`gei1` | 取消雙逗號隔離，改貼詞尾並以句號收束：「同重心 G。」 |
| 粵語 | `中伏架` | 句尾語氣詞 `架` 略生硬 | 省去 `架` 改收束為「中伏。」 |
| 粵語 | `垂心，H，` | 單字母 `H` 被雙逗號夾住易讀成 `Heks` | 改為緊貼「垂心 H，同埋重心 G。」 |
| 粵語 | `慢慢試玩` | `試` 易飄讀成 `思` `si1` | 改用自然搭配「自己試下玩。」（`si3 haa5`） |

---

## 三、全七站雙軌導覽講稿與實測時間軸明細（S0 – S6）

> 以下所有 `id`、`outFile`、實測秒數／響度及逐幕 `subtitle`、`ttsInput`、`riskTerms` 均直接由 [`scripts/voice_manifest.json`](../scripts/voice_manifest.json) 與 [`audio/manifest.json`](../audio/manifest.json) 同步產生。

### S0｜`s0` — 第 1 章：點與圓心

- **主導覽粵語 `tour_zh`**（`tour_zh_00_s0` → `audio/tour_zh/00-s0.mp3` · `40.584s` · `-20.48 LUFS` · peak `-2.83 dBFS` · `649344 B`）
  - **標題**：第 1 章：點與圓心
  - **學術摘要**：由一點 A(0,0) 與距離 PA = r 掃描成圓，放大半徑至 5 後平移圓心至 (3,4) 得到主角圓。
  - **幕 `1-1`｜兩點連線**（`0.000s – 11.491s`）
    - 字幕：我哋由一點 [[A(0, 0)]] 開始，再加多一點 [[P(3, 0)]]，連埋佢哋，距離就係 [[PA = 3]]。
    - TTS：我哋由原點 A，零，零開始。再加多一點 P，三，零。將兩點連埋一齊。佢哋嘅距離，就係 P A 等於三。
    - 檢核詞：`原點 A`、`P A 等於三`
  - **幕 `1-2`｜旋轉掃圓**（`11.491s – 19.983s`）
    - 字幕：跟住按實圓心 [[A(0, 0)]]，保持 [[PA = 3]] 唔變，逆時針轉足一個圈——一個圓就係咁畫出嚟喇！
    - TTS：跟住按實圓心 A。保持距離三唔變，逆時針轉足一個圈。你睇下，一個圓就係咁畫出嚟喇。
    - 檢核詞：`圓心 A`、`逆時針`
  - **幕 `1-3`｜放大 r = 5**（`19.983s – 28.993s`）
    - 字幕：試下唔郁圓心，淨係將半徑由 [[3]] 拉大到 [[5]]。對比入面個舊虛線圓，成個圓就一齊放大咗！
    - TTS：而家試下唔郁圓心。淨係將半徑由三，拉大到五。對比入面個虛線舊圓，成個圓就一齊放大咗。
    - 檢核詞：`半徑`、`虛線舊圓`
  - **幕 `1-4`｜平移圓心**（`28.993s – 40.584s`）
    - 字幕：最後固定半徑 [[r = 5]]，將圓心搬去 [[(3, 4)]]！你睇下，圓周剛好掂到原點 [[(0, 0)]]。記住呢隻主角圓，佢會陪我哋行到尾！
    - TTS：最後固定半徑係五。將圓心搬去三，四。你睇下，個圓周剛好掂到原點，零，零。記住呢隻主角圓呀，佢會陪我哋行到最尾。
    - 檢核詞：`圓周`、`原點`、`記住`、`主角圓`

- **主導覽英語 `tour_en`**（`tour_en_00_s0` → `audio/tour_en/00-s0.mp3` · `44.328s` · `-20.48 LUFS` · peak `-1.53 dBFS` · `709248 B`）
  - **標題**：Chapter 1: Point & Centre
  - **學術摘要**：Start from point A(0,0) and distance PA = r to sweep a circle, expand radius to 5, then shift centre to (3,4) for the hero circle.
  - **幕 `1-1`｜2 Points → Line**（`0.000s – 10.849s`）
    - 字幕：Let's start with one point [[A(0, 0)]], add [[P(3, 0)]], and connect them — their distance is [[PA = 3]].
    - TTS：Let's start with one point A at zero, zero. Add a second point P at three, zero, and connect them. Their distance is P A equals three.
    - 檢核詞：`point A`、`P A equals three`
  - **幕 `1-2`｜Sweep Circle**（`10.849s – 20.441s`）
    - 字幕：Now hold centre [[A(0, 0)]] steady, keep [[PA = 3]] fixed, and turn a full circle — that's how a circle is born!
    - TTS：Now hold centre A steady, keep the distance fixed at three, and sweep a full turn counterclockwise. Look, that is how a circle is born.
    - 檢核詞：`counterclockwise`
  - **幕 `1-3`｜Expand r = 5**（`20.441s – 31.507s`）
    - 字幕：Keep the centre still and stretch only the radius from [[3]] to [[5]]. Compare with the dashed original — the whole circle scales up!
    - TTS：Let's keep the centre still, and stretch only the radius from three to five. Compare it with the dashed original inside. The whole circle expands evenly.
    - 檢核詞：`dashed original`
  - **幕 `1-4`｜Shift Centre**（`31.507s – 44.328s`）
    - 字幕：Finally, lock [[r = 5]] and move the centre to [[(3, 4)]] — notice it touches the origin [[(0, 0)]] right on the edge! Remember this hero circle.
    - TTS：Finally, lock the radius at five, and shift the centre to three, four. Notice how the rim touches the origin at zero, zero. Remember this hero circle, because it stays with us all the way to the finale.
    - 檢核詞：`origin`、`hero circle`

---

### S1｜`s1` — 第 2 章：多一點連線

- **主導覽粵語 `tour_zh`**（`tour_zh_01_s1` → `audio/tour_zh/01-s1.mp3` · `36.408s` · `-20.46 LUFS` · peak `-3.3 dBFS` · `582528 B`）
  - **標題**：第 2 章：多一點連線
  - **學術摘要**：於主角圓上取 A(6,0) 與 B(0,8)，距離為 10，中點 M(3,4) 恰好重合圓心 O，並延伸成直線一般式 4x + 3y − 24 = 0。
  - **幕 `2-1`｜圓上取兩點**（`0.000s – 13.073s`）
    - 字幕：接住上一站隻主角圓，我哋喺圓上面擺兩點：[[A(6, 0)]] 同 [[B(0, 8)]]。打橫相隔 6、打直相隔 8，連起嚟剛好長 [[10]]。
    - TTS：接住上一站隻主角圓。我哋喺圓上面擺兩點。點 A 係六，零，點 B 係零，八。打橫相隔六，打直相隔八。連起嚟呢條線，長度剛好係十。
    - 檢核詞：`點 A`、`點 B`、`打橫相隔六`、`打直相隔八`
  - **幕 `2-2`｜中點撞圓心**（`13.073s – 26.213s`）
    - 字幕：而家睇下 [[A]] 同 [[B]] 正中間嘅中點 [[M(3, 4)]]——咦？佢正正落喺第 1 站個主角圓心 [[O(3, 4)]] 上面！即係 [[AB]] 其實係直徑！
    - TTS：而家睇下點 A 同點 B。正中間嘅中點 M，係三，四。咦，你有冇發現。佢正正落喺上一站嘅圓心 O 上面。即係話，線段 A B 其實係一條直徑嚟架。
    - 檢核詞：`中點 M`、`圓心 O`、`直徑`
  - **幕 `2-3`｜延伸成直線**（`26.213s – 36.408s`）
    - 字幕：如果將呢條線兩邊無限拉長，佢就變咗一條直線，一般式係 [[4x + 3y − 24 = 0]]，斜率係 [[−4/3]]。
    - TTS：如果將呢條線兩邊無限拉長。佢就變咗一條直線。一般式係，四 x 加三 y 減二十四，等於零。斜率係負三分之四。
    - 檢核詞：`一般式`、`斜率`、`負三分之四`

- **主導覽英語 `tour_en`**（`tour_en_01_s1` → `audio/tour_en/01-s1.mp3` · `36.168s` · `-20.47 LUFS` · peak `-2.43 dBFS` · `578688 B`）
  - **標題**：Chapter 2: Two Points & Line
  - **學術摘要**：Place A(6,0) and B(0,8) on the hero circle, compute chord length 10 and midpoint M(3,4) = O, then extend into 4x + 3y − 24 = 0.
  - **幕 `2-1`｜Plot 2 Points**（`0.000s – 10.134s`）
    - 字幕：Staying on our hero circle, place [[A(6, 0)]] and [[B(0, 8)]]. Across 6 and up 8 — the segment connecting them has length [[10]].
    - TTS：Staying on our hero circle, let's place point A at six, zero, and point B at zero, eight. Six across and eight up gives a segment of length ten.
    - 檢核詞：`point A`、`point B`
  - **幕 `2-2`｜Midpoint = O**（`10.134s – 22.987s`）
    - 字幕：Now find midpoint [[M(3, 4)]] halfway between [[A]] and [[B]] — surprise! It lands right on Chapter 1's centre [[O(3, 4)]], so [[AB]] is a diameter!
    - TTS：Now look at the midpoint M at three, four, right between A and B. Surprise. It lands directly on our hero circle centre O. That means segment A B is actually a diameter.
    - 檢核詞：`midpoint M`、`diameter`
  - **幕 `2-3`｜Extend to Line**（`22.987s – 36.168s`）
    - 字幕：Stretch this segment outward forever on both sides and you get the line [[4x + 3y − 24 = 0]], with slope [[−4/3]].
    - TTS：If we stretch this segment outward forever on both sides, it becomes a full straight line. In general form, four x plus three y minus twenty four equals zero, with slope negative four thirds.
    - 檢核詞：`general form`、`negative four thirds`

---

### S2｜`s2` — 第 3 章：軌跡 Locus

- **主導覽粵語 `tour_zh`**（`tour_zh_02_s2` → `audio/tour_zh/02-s2.mp3` · `36.552s` · `-20.5 LUFS` · peak `-2.92 dBFS` · `584832 B`）
  - **標題**：第 3 章：軌跡 Locus
  - **學術摘要**：滿足 PA = PB 之動點軌跡為 AB 之垂直平分線（過中點 M）；與兩相交線等距之軌跡為一對互相垂直的角平分線。
  - **幕 `3-1`｜建立 PA = PB**（`0.000s – 11.730s`）
    - 字幕：收返兩邊條直線，留低 [[A]] 同 [[B]]。擺個動點 [[P]] 喺中點，佢去兩邊嘅距離都係 [[PA = PB = 5]]，啱啱好相等！
    - TTS：收返兩邊條直線，留低點 A 同點 B。擺個動點 P 喺中點上面。你睇下佢去兩邊嘅距離。P A 同 P B 都係五，啱啱好相等。
    - 檢核詞：`動點 P`、`P A 同 P B`
  - **幕 `3-2`｜掃出垂平線**（`11.730s – 22.079s`）
    - 字幕：跟住要 [[P]] 繼續郁，條件係任何一刻都要 [[PA = PB]]。佢行出嚟嘅路，就係穿過中點 [[M(3, 4)]] 嘅[[垂直平分線]]！
    - TTS：跟住要動點 P 繼續郁。條件係任何一刻，P A 都要等於 P B。佢行出嚟嘅路。就係穿過中點 M 嘅垂直平分線喇。
    - 檢核詞：`垂直平分線`、`中點 M`
  - **幕 `3-3`｜雙角平分線**（`22.079s – 36.552s`）
    - 字幕：換去原點 [[(0, 0)]] 睇下兩條相交線：同佢哋等距嘅軌跡唔止一條，而係[[一對互相垂直嘅角平分線]]！下一站即刻試下咩先叫真正垂直。
    - TTS：換去原點，零，零，睇下兩條相交線。同兩條線距離相等嘅軌跡，其實唔止一條。而係一對角平分線，仲互相垂直成九十度。下一站，我哋即刻睇下點樣用斜率檢查垂直。
    - 檢核詞：`軌跡`、`角平分線`、`垂直`

- **主導覽英語 `tour_en`**（`tour_en_02_s2` → `audio/tour_en/02-s2.mp3` · `40.632s` · `-20.53 LUFS` · peak `-2.05 dBFS` · `650112 B`）
  - **標題**：Chapter 3: Locus
  - **學術摘要**：Points keeping PA = PB trace the perpendicular bisector of AB through M; points equidistant from two intersecting lines form a pair of perpendicular angle bisectors.
  - **幕 `3-1`｜Balance PA = PB**（`0.000s – 12.260s`）
    - 字幕：Pull those outer rays back and keep [[A]] and [[B]]. Place a moving point [[P]] at the midpoint — both arms match at [[PA = PB = 5]]!
    - TTS：Let's pull those outer rays back and keep just points A and B. Put a moving point P at the midpoint. Both distances match cleanly at P A equals P B equals five.
    - 檢核詞：`P A equals P B`
  - **幕 `3-2`｜Trace Bisector**（`12.260s – 24.905s`）
    - 字幕：Now let [[P]] move while keeping [[PA = PB]] at every step. The path it traces is the [[perpendicular bisector]] straight through [[M(3, 4)]]!
    - TTS：Now let point P glide, while keeping P A equal to P B at every moment. The path it leaves behind is the perpendicular bisector, passing straight through midpoint M.
    - 檢核詞：`perpendicular bisector`
  - **幕 `3-3`｜Angle Bisectors**（`24.905s – 40.632s`）
    - 字幕：Zoom to [[(0, 0)]] with two crossing lines: points equidistant from both form not one, but a [[pair of 90° angle bisectors]]! Next, let's test perpendicular slopes.
    - TTS：Now shift to the origin with two crossing lines. Points equally far from both lines do not form just one line. They form a pair of angle bisectors meeting at ninety degrees. Next, let's see how slopes test for true perpendicular lines.
    - 檢核詞：`angle bisectors`

---

### S3｜`s3` — 第 4 章：斜線與垂直

- **主導覽粵語 `tour_zh`**（`tour_zh_03_s3` → `audio/tour_zh/03-s3.mp3` · `36.456s` · `-20.49 LUFS` · peak `-3.42 dBFS` · `583296 B`）
  - **標題**：第 4 章：斜線與垂直
  - **學術摘要**：兩非垂直線互相垂直之條件為負倒數 m₁m₂ = −1；由 O(3,4) 向 3x + 4y = 0 作垂線得垂足 F(0,0) 及最短距離 d = 5。
  - **幕 `4-1`｜只加負號陷阱**（`0.000s – 12.140s`）
    - 字幕：好多人計垂直都會中伏！以為斜率 [[m₁ = 1/2]]，加個負號變 [[m₂ = −1/2]] 就垂直？唔係呀！乘埋係 [[−0.25 ≠ −1]]，根本唔成 90°！
    - TTS：好多人計垂直都會中伏。以為斜率二分之一，加個負號變負二分之一就垂直。唔係呀。佢哋乘埋係負零點二五，唔等於負一，根本唔成九十度。
    - 檢核詞：`二分之一`、`負零點二五`
  - **幕 `4-2`｜轉入 90° 鎖定**（`12.140s – 22.558s`）
    - 字幕：要上下倒轉再加負號，轉到 [[m₂ = −2]] 先啱！你睇下，一轉到位就鎖實 [[90°]]，因為 [[m₁ × m₂ = −1]]！
    - TTS：要上下倒轉再加負號，轉去負二先啱。你睇下，一轉到位就鎖實九十度。因為二分之一乘負二，剛好等於負一。
    - 檢核詞：`負二`、`負一`
  - **幕 `4-3`｜垂落最短距離**（`22.558s – 36.456s`）
    - 字幕：返去睇主角圓心 [[O(3, 4)]]：由 [[O]] 垂直落去直線 [[3x + 4y = 0]]，垂足剛好落喺 [[F(0, 0)]]，最短距離剛好 [[d = 5]]！
    - TTS：而家返去睇主角圓心 O，三，四。由圓心 O 垂直落去直線，三 x 加四 y 等於零。垂足剛好落喺原點 F，零，零。呢段最短距離，剛好等於五。
    - 檢核詞：`垂足`、`原點 F`

- **主導覽英語 `tour_en`**（`tour_en_03_s3` → `audio/tour_en/03-s3.mp3` · `40.44s` · `-20.47 LUFS` · peak `-2.42 dBFS` · `647040 B`）
  - **標題**：Chapter 4: Slanted Lines & Perpendicularity
  - **學術摘要**：Two oblique lines are perpendicular iff m₁m₂ = −1; dropping a perpendicular from O(3,4) to 3x + 4y = 0 hits foot F(0,0) with distance d = 5.
  - **幕 `4-1`｜Sign-Flip Trap**（`0.000s – 11.700s`）
    - 字幕：Here's a classic trap! If [[m₁ = 1/2]], just flipping the sign to [[m₂ = −1/2]] is NOT 90° — their product is [[−0.25 ≠ −1]]!
    - TTS：Here is a classic exam trap. When the first slope is one half, simply flipping the sign to negative one half does not make ninety degrees. Their product is negative zero point two five, not negative one.
    - 檢核詞：`negative zero point two five`
  - **幕 `4-2`｜Lock 90°**（`11.700s – 25.848s`）
    - 字幕：You need the negative reciprocal — flip and negate to [[m₂ = −2]]! Watch it snap cleanly into [[90°]], where [[m₁ × m₂ = −1]].
    - TTS：You need the negative reciprocal, turning the second slope to negative two. Watch it rotate into place and lock cleanly at ninety degrees, because one half times negative two equals negative one.
    - 檢核詞：`negative reciprocal`
  - **幕 `4-3`｜Drop Foot F**（`25.848s – 40.440s`）
    - 字幕：Back to hero centre [[O(3, 4)]]: drop a perpendicular to [[3x + 4y = 0]]. It hits foot [[F(0, 0)]] with an exact shortest distance of [[d = 5]]!
    - TTS：Now bring back our hero centre O at three, four. Drop a perpendicular down to the line three x plus four y equals zero. The foot lands right at origin F, giving an exact shortest distance of five.
    - 檢核詞：`origin F`

---

### S4｜`s4` — 第 5 章：圓方程與相切

- **主導覽粵語 `tour_zh`**（`tour_zh_04_s4` → `audio/tour_zh/04-s4.mp3` · `44.16s` · `-20.47 LUFS` · peak `-2.1 dBFS` · `706560 B`）
  - **標題**：第 5 章：圓方程與相切
  - **學術摘要**：由標準式 (x−3)² + (y−4)² = 25 展開至一般式 x² + y² − 6x − 8y = 0；比較圓心距 d 與 r 判別相切（Δ = 0）與割線直徑（Δ > 0）。
  - **幕 `5-1`｜主角圓實體化**（`0.000s – 17.764s`）
    - 字幕：拎啱啱嗰段 [[d = 5]] 做半徑掃一圈，主角圓又返嚟喇！標準式係 [[(x − 3)² + (y − 4)² = 25]]，展開就係 [[x² + y² − 6x − 8y = 0]]。
    - TTS：拎啱啱嗰段距離五做半徑掃一圈，主角圓又返嚟喇。標準式係，括號 x 減三嘅平方，加括號 y 減四嘅平方，等於二十五。展開就係一般式，x 平方加 y 平方，減六 x，減八 y，等於零。
    - 檢核詞：`標準式`、`x 平方加 y 平方`
  - **幕 `5-2`｜推近鎖定相切**（`17.764s – 32.199s`）
    - 字幕：而家將直線 [[3x + 4y = c]] 由圓外面慢慢推入去。一掂到 [[F(0, 0)]] 就停——圓心距離 [[d = r = 5]]，啱啱好 [[90°]] 相切，[[Δ = 0]]！
    - TTS：而家將直線，三 x 加四 y 等於常數 c，由圓外面慢慢推入去。一掂到原點 F 就停。圓心距離剛好等於半徑五。成九十度相設，判別式 Delta 等於零。
    - 檢核詞：`常數 c`、`判別式 Delta`
  - **幕 `5-3`｜切線變直徑**（`32.199s – 44.160s`）
    - 字幕：如果唔停、繼續推入去穿過圓心 [[O(3, 4)]] 會點呢？一個切點會即刻拆開變兩個交點（[[Δ > 0]]），條線就變成呢隻圓嘅[[直徑]]！
    - TTS：如果唔停，繼續推入去，穿過圓心，點 O，會點呢。原本一個設點，會即刻拆開變做兩個交點，Delta 大過零。呢條線，就變成呢隻圓嘅直徑。
    - 檢核詞：`圓心，點 O`、`切點`、`Delta 大過零`

- **主導覽英語 `tour_en`**（`tour_en_04_s4` → `audio/tour_en/04-s4.mp3` · `46.296s` · `-20.49 LUFS` · peak `-2.82 dBFS` · `740736 B`）
  - **標題**：Chapter 5: Circle Equation & Tangency
  - **學術摘要**：Expand standard form (x−3)² + (y−4)² = 25 to x² + y² − 6x − 8y = 0, then compare d vs r for tangency (Δ = 0) and secant diameter (Δ > 0).
  - **幕 `5-1`｜Hero Circle Eq.**（`0.000s – 20.368s`）
    - 字幕：Use that exact [[d = 5]] as the radius and our hero circle returns! Standard form [[(x − 3)² + (y − 4)² = 25]] expands to [[x² + y² − 6x − 8y = 0]].
    - TTS：Use that distance of five as the radius, and our hero circle returns. Its standard form is x minus three squared, plus y minus four squared, equals twenty five. Expanding it gives the general form, x squared plus y squared, minus six x, minus eight y, equals zero.
    - 檢核詞：`x squared plus y squared`
  - **幕 `5-2`｜Lock Tangent**（`20.368s – 35.351s`）
    - 字幕：Now slide [[3x + 4y = c]] inward from outside the circle. Stop right at [[F(0, 0)]]: [[d = r = 5]] locks a [[90°]] tangent where [[Δ = 0]]!
    - TTS：Now slide the line three x plus four y equals c inward from outside the circle. Stop the moment it kisses origin F. The centre distance equals radius five, locking a ninety degree tangent where discriminant Delta equals zero.
    - 檢核詞：`discriminant Delta`
  - **幕 `5-3`｜Secant → Diameter**（`35.351s – 46.296s`）
    - 字幕：Keep pushing straight through centre [[O(3, 4)]] — that single tangent point splits into two hits ([[Δ > 0]]), turning the line into a [[diameter]]!
    - TTS：Keep pushing straight through centre O, and watch what happens. That single touch splits into two intersections, with Delta greater than zero, turning the line right into a diameter.
    - 檢核詞：`Delta greater than zero`

---

### S5｜`s5` — 第 6 章：直徑出內圓

- **主導覽粵語 `tour_zh`**（`tour_zh_05_s5` → `audio/tour_zh/05-s5.mp3` · `42.336s` · `-20.49 LUFS` · peak `-2.42 dBFS` · `677376 B`）
  - **標題**：第 6 章：直徑出內圓
  - **學術摘要**：直徑 BC 所對圓周角為 90°（不含端點 B, C）；停於 A(0,0) 得 6–8–10 直角三角形外接圓 O(3,4), R=5 及內切圓 I(2,2), r=2。
  - **幕 `6-1`｜直徑對 90°**（`0.000s – 15.631s`）
    - 字幕：將條直徑轉正去 [[B(6, 0)]] 同 [[C(0, 8)]]——記住兩端係空心唔包架！無論 [[P]] 點郁，夾角永遠係 [[90°]]，最後停落 [[A(0, 0)]]！
    - TTS：將條直徑轉正去點 B，六，零，同點 C，零，八。記住呀，直徑兩端係空心唔包架。無論點 P 喺個圓上面點樣郁，夾角永遠都係九十度。最後停落原點 A，零，零。
    - 檢核詞：`直徑兩端`、`空心`
  - **幕 `6-2`｜6-8-10 外接圓**（`15.631s – 30.293s`）
    - 字幕：一停落 [[A(0, 0)]]，就砌出經典 [[6–8–10]] 直角三角形！斜邊 [[BC = 10]] 就係主角[[外接圓]]直徑，所以圓心喺 [[O(3, 4)]]、半徑 [[R = 5]]。
    - TTS：點 P 一停落原點 A，就砌出經典嘅六，八，十，直角三角形。斜邊 B C 長度係十，正正係外接圓嘅直徑。所以外接圓圓心喺點 O，三，四，半徑等於五。
    - 檢核詞：`斜邊 B C`、`外接圓`
  - **幕 `6-3`｜三切線出內圓**（`30.293s – 42.336s`）
    - 字幕：再望入三角形裡面：標出內心 [[I(2, 2)]]，向三條邊畫出三條垂直半徑，就可以充起一個貼齊三邊嘅[[內切圓 r = 2]]！
    - TTS：再望入三角形裡面。標出內心，I，二，二。向三條邊畫出三條垂直半徑。就可以充起一個內切圓，啱啱好貼齊三條邊，半徑係二。
    - 檢核詞：`標出內心，I`、`內切圓`

- **主導覽英語 `tour_en`**（`tour_en_05_s5` → `audio/tour_en/05-s5.mp3` · `42.384s` · `-20.5 LUFS` · peak `-2.14 dBFS` · `678144 B`）
  - **標題**：Chapter 6: Diameter & Incircle
  - **學術摘要**：Diameter BC subtends 90° excluding endpoints B, C; docking at A(0,0) forms a 6–8–10 right triangle with circumcircle O(3,4), R=5 and incircle I(2,2), r=2.
  - **幕 `6-1`｜Diameter 90°**（`0.000s – 15.639s`）
    - 字幕：Turn that diameter to [[B(6, 0)]] and [[C(0, 8)]] — remember the hollow endpoints are excluded! As [[P]] glides around, the angle stays [[90°]] all the way to [[A(0, 0)]].
    - TTS：Rotate that diameter onto point B at six, zero, and point C at zero, eight. Remember, the two hollow endpoints are excluded. As point P glides around the rim, the angle stays ninety degrees all the way to origin A.
    - 檢核詞：`hollow endpoints`
  - **幕 `6-2`｜6-8-10 Circumcircle**（`15.639s – 28.993s`）
    - 字幕：Landing at [[A(0, 0)]] builds the classic [[6–8–10]] right triangle! Hypotenuse [[BC = 10]] is our [[circumcircle]] diameter, giving centre [[O(3, 4)]] and [[R = 5]].
    - TTS：Landing at origin A locks in the classic six, eight, ten right triangle. Hypotenuse B C of length ten is the diameter of our circumcircle, with centre O at three, four, and radius five.
    - 檢核詞：`circumcircle`
  - **幕 `6-3`｜3 Tangents → Incircle**（`28.993s – 42.384s`）
    - 字幕：Now look inside the triangle: spot incentre [[I(2, 2)]], drop three perpendicular radii to the sides, and inflate the [[inscribed circle]] (incircle) of radius [[r = 2]]!
    - TTS：Now look inside the triangle. Spot the incentre I at two, two, drop three perpendicular radii to the sides, and inflate the inscribed circle of radius two, touching all three edges neatly.
    - 檢核詞：`incentre I`、`inscribed circle`

---

### S6｜`s6` — 第 7 章・大結局：四心大匯聚

- **主導覽粵語 `tour_zh`**（`tour_zh_06_s6` → `audio/tour_zh/06-s6.mp3` · `41.208s` · `-20.48 LUFS` · peak `-2.52 dBFS` · `659328 B`）
  - **標題**：第 7 章・大結局：四心大匯聚
  - **學術摘要**：外心 O、內心 I、重心 G、垂心 H 匯聚；H–G–O 共線構成 2:1 歐拉線，鈍角三角形時 O 與 H 均位於形外。
  - **幕 `7-1`｜四心齊集**（`0.000s – 13.288s`）
    - 字幕：嚟到大結局！保留上一站嘅外心 [[O]] 同內心 [[I]]，再畫三條中線標出重心 [[G]]、三條垂直高線標出垂心 [[H]]——三角形[[四心]]正式齊集！
    - TTS：嚟到大結局喇。保留上一站嘅外心，O，同內心，I。再畫三條中線，標出重心，G。畫三條垂直高線，標出垂心，H。三角形四心，正式齊集。
    - 檢核詞：`外心，O`、`內心，I`、`標出重心，G`、`標出垂心，H`
  - **幕 `7-2`｜連成歐拉線**（`13.288s – 24.196s`）
    - 字幕：最神奇嘅係望下 [[H]]、[[G]]、[[O]] 呢三點：佢哋永遠排成一直線，就係比例 [[2 : 1]] 嘅[[歐拉線]]！
    - TTS：最神奇嘅係，你望下垂心 H，同埋重心 G。仲有，外心，O，呢三點。佢哋永遠排成一直線。呢條就係比例二比一嘅歐拉線。
    - 檢核詞：`同埋，外心，O`、`歐拉線`、`比例二比一`
  - **幕 `7-3`｜鈍角破框反轉**（`24.196s – 41.208s`）
    - 字幕：最後睇埋經典考試陷阱！將頂點 [[C]] 拉成鈍角——外心 [[O]] 同垂心 [[H]] 會齊齊飛出三角形外面，但依然死貼歐拉線！睇完就可以自己拖拉頂點試玩喇。
    - TTS：最後睇埋經典考試陷阱。將頂點 C 慢慢拉成鈍角。你睇下，外心，O，同垂心，H，齊齊飛咗去三角形外面。但佢哋依然死貼住歐拉線。睇完導覽，你隨時可以自己拖拉三個頂點，自己試下玩。
    - 檢核詞：`經典考試陷阱`、`鈍角`、`歐拉線`

- **主導覽英語 `tour_en`**（`tour_en_06_s6` → `audio/tour_en/06-s6.mp3` · `44.352s` · `-20.48 LUFS` · peak `-1.46 dBFS` · `709632 B`）
  - **標題**：Chapter 7: Four Centres Unite — Finale
  - **學術摘要**：All four centres O, I, G, H converge; H, G, O lie collinearly on the 2:1 Euler line, and obtuse triangles push both O and H outside.
  - **幕 `7-1`｜Unite O, I, G, H**（`0.000s – 15.134s`）
    - 字幕：Welcome to the finale! Keep [[O]] and [[I]] from Chapter 6, add three medians for centroid [[G]] and three altitudes for orthocentre [[H]] — all [[four centres]] unite!
    - TTS：Welcome to the finale. Keep circumcentre O and incentre I from Chapter six. Add three medians to locate centroid G, and three altitudes for orthocentre H. All four triangle centres are now united.
    - 檢核詞：`circumcentre O`、`orthocentre H`
  - **幕 `7-2`｜Draw Euler Line**（`15.134s – 28.325s`）
    - 字幕：Here's the magic: look at [[H]], [[G]], and [[O]] — they always line up in one straight golden line, the [[2 : 1 Euler line]]!
    - TTS：Here is the magic. Look at orthocentre H, centroid G, and circumcentre O. They always line up on one straight line, known as the Euler line, in an exact two to one ratio.
    - 檢核詞：`Euler line`
  - **幕 `7-3`｜Obtuse Breakout**（`28.325s – 44.352s`）
    - 字幕：One last exam trap! Drag vertex [[C]] to make an obtuse triangle — [[O]] and [[H]] both fly outside, yet stay glued to the Euler line! Now go ahead and drag the vertices yourself.
    - TTS：One last exam trap before we finish. Drag vertex C slowly to make an obtuse triangle. Both circumcentre O and orthocentre H fly outside the triangle, yet stay glued to the Euler line. Now you can exit the tour and drag the vertices yourself.
    - 檢核詞：`obtuse triangle`、`Euler line`

---
