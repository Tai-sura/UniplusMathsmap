/**
 * Zero-DOM Continuous Guided Tour Timeline — V5.11 (22-Beat Conversational Audio-Master Storyboard)
 * Strict "One-Beat, One-Change" progression across all 7 pure geometry stations:
 *   - Hero Circle: O(3, 4), R = 5 passing through A(0, 0)  [x² + y² − 6x − 8y = 0]
 *   - Hero Right △: A(0, 0), B(6, 0), C(0, 8)  [6–8–10, midpoint M(3, 4) = O, incircle I(2, 2), r = 2]
 * Driven by real MiniMax MP3 Audio-Master (`audioMode: 'mp3'`, exact measured timestamps from audio/manifest.json):
 *   - tour_zh: Cantonese_ProfessionalHost（F) @ 1.02x (48 kHz / 128 kbps Mono, -20.5 LUFS)
 *   - tour_en: English_WiseScholar @ 1.00x (48 kHz / 128 kbps Mono, -20.5 LUFS)
 * Includes delayed chained tweens (`tweenDelay`), hero ghost memory overlays, motion arrows,
 * spotlight rings, tutor choreography, and continuity chapter cards.
 */

export const TOUR_TIMELINES = {
  "s0": {
    "audioMode": "mp3",
    "chapterCard": {
      "zh": {
        "kicker": "第 1 章",
        "title": "點與圓心",
        "sub": "由一點、兩點連線，慢慢掃出主角圓"
      },
      "en": {
        "kicker": "Chapter 1",
        "title": "Point & Centre",
        "sub": "From one point and a segment to our hero circle"
      }
    },
    "zh": {
      "durationSec": 40.584,
      "cues": [
        {
          "tStart": 0,
          "tEnd": 11.491,
          "cueLabel": "兩點連線",
          "subtitle": "我哋由一點 [[A(0, 0)]] 開始，再加多一點 [[P(3, 0)]]，連埋佢哋，距離就係 [[PA = 3]]。",
          "set": {
            "phase": "circle",
            "circH": 0,
            "circK": 0,
            "circR": 3,
            "px": 3,
            "py": 0,
            "kineticDemo": true
          },
          "tutorStage": "fly-in",
          "spotlight": {
            "x": 0,
            "y": 0,
            "color": "gold"
          }
        },
        {
          "tStart": 11.491,
          "tEnd": 19.983,
          "cueLabel": "旋轉掃圓",
          "subtitle": "跟住按實圓心 [[A(0, 0)]]，保持 [[PA = 3]] 唔變，逆時針轉足一個圈——一個圓就係咁畫出嚟喇！",
          "set": {
            "phase": "circle",
            "circH": 0,
            "circK": 0,
            "circR": 3,
            "px": 3,
            "py": 0,
            "kineticDemo": true
          },
          "tutorStage": "hop",
          "spotlight": {
            "x": 0,
            "y": 0,
            "color": "cyan"
          }
        },
        {
          "tStart": 19.983,
          "tEnd": 28.993,
          "cueLabel": "放大 r = 5",
          "subtitle": "試下唔郁圓心，淨係將半徑由 [[3]] 拉大到 [[5]]。對比入面個舊虛線圓，成個圓就一齊放大咗！",
          "set": {
            "phase": "circle",
            "circH": 0,
            "circK": 0,
            "circR": 5,
            "px": 5,
            "py": 0,
            "kineticDemo": false
          },
          "tween": true,
          "tweenDur": 2.2,
          "tweenDelay": 0.4,
          "tutorStage": "hop",
          "spotlight": {
            "x": 5,
            "y": 0,
            "color": "gold",
            "badgeZh": "半徑放大 r = 5",
            "badgeEn": "Radius expands to 5"
          }
        },
        {
          "tStart": 28.993,
          "tEnd": 40.584,
          "cueLabel": "平移圓心",
          "subtitle": "最後固定半徑 [[r = 5]]，將圓心搬去 [[(3, 4)]]！你睇下，圓周剛好掂到原點 [[(0, 0)]]。記住呢隻主角圓，佢會陪我哋行到尾！",
          "set": {
            "phase": "shift",
            "circH": 3,
            "circK": 4,
            "circR": 5,
            "px": 0,
            "py": 0,
            "kineticDemo": false
          },
          "tween": true,
          "tweenDur": 2.2,
          "tweenDelay": 0.85,
          "tutorStage": "eureka",
          "tutorMood": "eureka",
          "spotlight": {
            "x": 0,
            "y": 0,
            "color": "green",
            "badgeZh": "剛好過原點 (0,0)！",
            "badgeEn": "Passes (0,0)!"
          }
        }
      ]
    },
    "en": {
      "durationSec": 44.328,
      "cues": [
        {
          "tStart": 0,
          "tEnd": 10.849,
          "cueLabel": "2 Points → Line",
          "subtitle": "Let's start with one point [[A(0, 0)]], add [[P(3, 0)]], and connect them — their distance is [[PA = 3]].",
          "set": {
            "phase": "circle",
            "circH": 0,
            "circK": 0,
            "circR": 3,
            "px": 3,
            "py": 0,
            "kineticDemo": true
          },
          "tutorStage": "fly-in",
          "spotlight": {
            "x": 0,
            "y": 0,
            "color": "gold"
          }
        },
        {
          "tStart": 10.849,
          "tEnd": 20.441,
          "cueLabel": "Sweep Circle",
          "subtitle": "Now hold centre [[A(0, 0)]] steady, keep [[PA = 3]] fixed, and turn a full circle — that's how a circle is born!",
          "set": {
            "phase": "circle",
            "circH": 0,
            "circK": 0,
            "circR": 3,
            "px": 3,
            "py": 0,
            "kineticDemo": true
          },
          "tutorStage": "hop",
          "spotlight": {
            "x": 0,
            "y": 0,
            "color": "cyan"
          }
        },
        {
          "tStart": 20.441,
          "tEnd": 31.507,
          "cueLabel": "Expand r = 5",
          "subtitle": "Keep the centre still and stretch only the radius from [[3]] to [[5]]. Compare with the dashed original — the whole circle scales up!",
          "set": {
            "phase": "circle",
            "circH": 0,
            "circK": 0,
            "circR": 5,
            "px": 5,
            "py": 0,
            "kineticDemo": false
          },
          "tween": true,
          "tweenDur": 2.2,
          "tweenDelay": 0.4,
          "tutorStage": "hop",
          "spotlight": {
            "x": 5,
            "y": 0,
            "color": "gold",
            "badgeZh": "半徑放大 r = 5",
            "badgeEn": "Radius expands to 5"
          }
        },
        {
          "tStart": 31.507,
          "tEnd": 44.328,
          "cueLabel": "Shift Centre",
          "subtitle": "Finally, lock [[r = 5]] and move the centre to [[(3, 4)]] — notice it touches the origin [[(0, 0)]] right on the edge! Remember this hero circle.",
          "set": {
            "phase": "shift",
            "circH": 3,
            "circK": 4,
            "circR": 5,
            "px": 0,
            "py": 0,
            "kineticDemo": false
          },
          "tween": true,
          "tweenDur": 2.2,
          "tweenDelay": 0.85,
          "tutorStage": "eureka",
          "tutorMood": "eureka",
          "spotlight": {
            "x": 0,
            "y": 0,
            "color": "green",
            "badgeZh": "剛好過原點 (0,0)！",
            "badgeEn": "Passes (0,0)!"
          }
        }
      ]
    }
  },
  "s1": {
    "audioMode": "mp3",
    "chapterCard": {
      "zh": {
        "kicker": "第 2 章",
        "title": "多一點連線",
        "sub": "承接第 1 章主角圓 O(3,4), r=5"
      },
      "en": {
        "kicker": "Chapter 2",
        "title": "Two Points & Line",
        "sub": "Continuing from Hero Circle O(3,4), r=5"
      }
    },
    "zh": {
      "durationSec": 36.408,
      "cues": [
        {
          "tStart": 0,
          "tEnd": 13.073,
          "cueLabel": "圓上取兩點",
          "subtitle": "接住上一站隻主角圓，我哋喺圓上面擺兩點：[[A(6, 0)]] 同 [[B(0, 8)]]。打橫相隔 6、打直相隔 8，連起嚟剛好長 [[10]]。",
          "set": {
            "phase": "segment",
            "x1": 6,
            "y1": 0,
            "x2": 0,
            "y2": 8
          },
          "heroGhost": true,
          "tutorStage": "fly-in",
          "spotlight": {
            "x": 6,
            "y": 0,
            "color": "gold"
          }
        },
        {
          "tStart": 13.073,
          "tEnd": 26.213,
          "cueLabel": "中點撞圓心",
          "subtitle": "而家睇下 [[A]] 同 [[B]] 正中間嘅中點 [[M(3, 4)]]——咦？佢正正落喺第 1 站個主角圓心 [[O(3, 4)]] 上面！即係 [[AB]] 其實係直徑！",
          "set": {
            "phase": "segment",
            "x1": 6,
            "y1": 0,
            "x2": 0,
            "y2": 8
          },
          "heroGhost": true,
          "tutorStage": "eureka",
          "tutorMood": "eureka",
          "spotlight": {
            "x": 3,
            "y": 4,
            "color": "gold",
            "badgeZh": "M(3,4) = 主角圓心 O！",
            "badgeEn": "M(3,4) = Hero Centre O!"
          }
        },
        {
          "tStart": 26.213,
          "tEnd": 36.408,
          "cueLabel": "延伸成直線",
          "subtitle": "如果將呢條線兩邊無限拉長，佢就變咗一條直線，一般式係 [[4x + 3y − 24 = 0]]，斜率係 [[−4/3]]。",
          "set": {
            "phase": "line",
            "x1": 6,
            "y1": 0,
            "x2": 0,
            "y2": 8
          },
          "heroGhost": true,
          "tutorStage": "hop",
          "spotlight": {
            "x": 3,
            "y": 4,
            "color": "cyan"
          }
        }
      ]
    },
    "en": {
      "durationSec": 36.168,
      "cues": [
        {
          "tStart": 0,
          "tEnd": 10.134,
          "cueLabel": "Plot 2 Points",
          "subtitle": "Staying on our hero circle, place [[A(6, 0)]] and [[B(0, 8)]]. Across 6 and up 8 — the segment connecting them has length [[10]].",
          "set": {
            "phase": "segment",
            "x1": 6,
            "y1": 0,
            "x2": 0,
            "y2": 8
          },
          "heroGhost": true,
          "tutorStage": "fly-in",
          "spotlight": {
            "x": 6,
            "y": 0,
            "color": "gold"
          }
        },
        {
          "tStart": 10.134,
          "tEnd": 22.987,
          "cueLabel": "Midpoint = O",
          "subtitle": "Now find midpoint [[M(3, 4)]] halfway between [[A]] and [[B]] — surprise! It lands right on Chapter 1's centre [[O(3, 4)]], so [[AB]] is a diameter!",
          "set": {
            "phase": "segment",
            "x1": 6,
            "y1": 0,
            "x2": 0,
            "y2": 8
          },
          "heroGhost": true,
          "tutorStage": "eureka",
          "tutorMood": "eureka",
          "spotlight": {
            "x": 3,
            "y": 4,
            "color": "gold",
            "badgeZh": "M(3,4) = 主角圓心 O！",
            "badgeEn": "M(3,4) = Hero Centre O!"
          }
        },
        {
          "tStart": 22.987,
          "tEnd": 36.168,
          "cueLabel": "Extend to Line",
          "subtitle": "Stretch this segment outward forever on both sides and you get the line [[4x + 3y − 24 = 0]], with slope [[−4/3]].",
          "set": {
            "phase": "line",
            "x1": 6,
            "y1": 0,
            "x2": 0,
            "y2": 8
          },
          "heroGhost": true,
          "tutorStage": "hop",
          "spotlight": {
            "x": 3,
            "y": 4,
            "color": "cyan"
          }
        }
      ]
    }
  },
  "s2": {
    "audioMode": "mp3",
    "chapterCard": {
      "zh": {
        "kicker": "第 3 章",
        "title": "軌跡 Locus",
        "sub": "直接從上章延伸直線與中點 M(3,4) 轉出垂平線"
      },
      "en": {
        "kicker": "Chapter 3",
        "title": "Locus",
        "sub": "Continuing straight from the extended line & midpoint M(3,4)"
      }
    },
    "zh": {
      "durationSec": 36.552,
      "cues": [
        {
          "tStart": 0,
          "tEnd": 11.73,
          "cueLabel": "建立 PA = PB",
          "subtitle": "收返兩邊條直線，留低 [[A]] 同 [[B]]。擺個動點 [[P]] 喺中點，佢去兩邊嘅距離都係 [[PA = PB = 5]]，啱啱好相等！",
          "set": {
            "mode": "bisector",
            "locusAx": 6,
            "locusAy": 0,
            "locusBx": 0,
            "locusBy": 8,
            "px": 3,
            "py": 4,
            "trail": [],
            "kineticDemo": false
          },
          "heroGhost": true,
          "tutorStage": "fly-in",
          "spotlight": {
            "x": 3,
            "y": 4,
            "color": "green",
            "badgeZh": "PA = PB = 5 ✓",
            "badgeEn": "PA = PB = 5 ✓"
          }
        },
        {
          "tStart": 11.73,
          "tEnd": 22.079,
          "cueLabel": "掃出垂平線",
          "subtitle": "跟住要 [[P]] 繼續郁，條件係任何一刻都要 [[PA = PB]]。佢行出嚟嘅路，就係穿過中點 [[M(3, 4)]] 嘅[[垂直平分線]]！",
          "set": {
            "mode": "bisector",
            "locusAx": 6,
            "locusAy": 0,
            "locusBx": 0,
            "locusBy": 8,
            "px": 3,
            "py": 4,
            "trail": [],
            "kineticDemo": true
          },
          "heroGhost": true,
          "tutorStage": "eureka",
          "tutorMood": "eureka",
          "spotlight": {
            "x": 3,
            "y": 4,
            "color": "green",
            "badgeZh": "必過中點 M(3,4)",
            "badgeEn": "Passes M(3,4)"
          }
        },
        {
          "tStart": 22.079,
          "tEnd": 36.552,
          "cueLabel": "雙角平分線",
          "subtitle": "換去原點 [[(0, 0)]] 睇下兩條相交線：同佢哋等距嘅軌跡唔止一條，而係[[一對互相垂直嘅角平分線]]！下一站即刻試下咩先叫真正垂直。",
          "set": {
            "mode": "angle",
            "locusOx": 0,
            "locusOy": 0,
            "locusAngleDeg": 60,
            "px": 3,
            "py": 1.73,
            "trail": [],
            "kineticDemo": true
          },
          "tutorStage": "hop",
          "spotlight": {
            "x": 0,
            "y": 0,
            "color": "pink",
            "badgeZh": "一對互垂 90°",
            "badgeEn": "Two ⊥ bisectors"
          }
        }
      ]
    },
    "en": {
      "durationSec": 40.632,
      "cues": [
        {
          "tStart": 0,
          "tEnd": 12.26,
          "cueLabel": "Balance PA = PB",
          "subtitle": "Pull those outer rays back and keep [[A]] and [[B]]. Place a moving point [[P]] at the midpoint — both arms match at [[PA = PB = 5]]!",
          "set": {
            "mode": "bisector",
            "locusAx": 6,
            "locusAy": 0,
            "locusBx": 0,
            "locusBy": 8,
            "px": 3,
            "py": 4,
            "trail": [],
            "kineticDemo": false
          },
          "heroGhost": true,
          "tutorStage": "fly-in",
          "spotlight": {
            "x": 3,
            "y": 4,
            "color": "green",
            "badgeZh": "PA = PB = 5 ✓",
            "badgeEn": "PA = PB = 5 ✓"
          }
        },
        {
          "tStart": 12.26,
          "tEnd": 24.905,
          "cueLabel": "Trace Bisector",
          "subtitle": "Now let [[P]] move while keeping [[PA = PB]] at every step. The path it traces is the [[perpendicular bisector]] straight through [[M(3, 4)]]!",
          "set": {
            "mode": "bisector",
            "locusAx": 6,
            "locusAy": 0,
            "locusBx": 0,
            "locusBy": 8,
            "px": 3,
            "py": 4,
            "trail": [],
            "kineticDemo": true
          },
          "heroGhost": true,
          "tutorStage": "eureka",
          "tutorMood": "eureka",
          "spotlight": {
            "x": 3,
            "y": 4,
            "color": "green",
            "badgeZh": "必過中點 M(3,4)",
            "badgeEn": "Passes M(3,4)"
          }
        },
        {
          "tStart": 24.905,
          "tEnd": 40.632,
          "cueLabel": "Angle Bisectors",
          "subtitle": "Zoom to [[(0, 0)]] with two crossing lines: points equidistant from both form not one, but a [[pair of 90° angle bisectors]]! Next, let's test perpendicular slopes.",
          "set": {
            "mode": "angle",
            "locusOx": 0,
            "locusOy": 0,
            "locusAngleDeg": 60,
            "px": 3,
            "py": 1.73,
            "trail": [],
            "kineticDemo": true
          },
          "tutorStage": "hop",
          "spotlight": {
            "x": 0,
            "y": 0,
            "color": "pink",
            "badgeZh": "一對互垂 90°",
            "badgeEn": "Two ⊥ bisectors"
          }
        }
      ]
    }
  },
  "s3": {
    "audioMode": "mp3",
    "chapterCard": {
      "zh": {
        "kicker": "第 4 章",
        "title": "斜線與垂直",
        "sub": "原地承接原點 (0,0) 互垂雙線，拆解 m₁m₂ = −1"
      },
      "en": {
        "kicker": "Chapter 4",
        "title": "Slanted Lines",
        "sub": "From the 90° pair at (0,0) to m₁m₂ = −1 & d = 5"
      }
    },
    "zh": {
      "durationSec": 36.456,
      "cues": [
        {
          "tStart": 0,
          "tEnd": 12.14,
          "cueLabel": "只加負號陷阱",
          "subtitle": "好多人計垂直都會中伏！以為斜率 [[m₁ = 1/2]]，加個負號變 [[m₂ = −1/2]] 就垂直？唔係呀！乘埋係 [[−0.25 ≠ −1]]，根本唔成 90°！",
          "set": {
            "phase": "perp",
            "m1": 0.5,
            "c1": 0,
            "m2": -0.5,
            "c2": 0,
            "kineticDemo": false
          },
          "tutorStage": "pop-in",
          "tutorMood": "warn",
          "spotlight": {
            "x": 0,
            "y": 0,
            "color": "pink",
            "badgeZh": "陷阱：m₁m₂ = −0.25 ≠ −1",
            "badgeEn": "Trap: m₁m₂ = −0.25 ≠ −1"
          }
        },
        {
          "tStart": 12.14,
          "tEnd": 22.558,
          "cueLabel": "轉入 90° 鎖定",
          "subtitle": "要上下倒轉再加負號，轉到 [[m₂ = −2]] 先啱！你睇下，一轉到位就鎖實 [[90°]]，因為 [[m₁ × m₂ = −1]]！",
          "set": {
            "phase": "perp",
            "m1": 0.5,
            "c1": 0,
            "m2": -2,
            "c2": 0,
            "kineticDemo": false
          },
          "tween": true,
          "tweenDur": 2.2,
          "tweenDelay": 0.45,
          "tutorStage": "eureka",
          "tutorMood": "eureka",
          "spotlight": {
            "x": 0,
            "y": 0,
            "color": "green",
            "badgeZh": "90° · m₁m₂ = −1",
            "badgeEn": "90° · m₁m₂ = −1"
          }
        },
        {
          "tStart": 22.558,
          "tEnd": 36.456,
          "cueLabel": "垂落最短距離",
          "subtitle": "返去睇主角圓心 [[O(3, 4)]]：由 [[O]] 垂直落去直線 [[3x + 4y = 0]]，垂足剛好落喺 [[F(0, 0)]]，最短距離剛好 [[d = 5]]！",
          "set": {
            "phase": "foot",
            "m1": -0.75,
            "c1": 0,
            "px": 3,
            "py": 4,
            "kineticDemo": false
          },
          "heroGhost": true,
          "tutorStage": "hop",
          "spotlight": {
            "x": 0,
            "y": 0,
            "color": "gold",
            "badgeZh": "垂足 F(0,0) · 最短 d = 5",
            "badgeEn": "Foot F(0,0) · Shortest d = 5"
          }
        }
      ]
    },
    "en": {
      "durationSec": 40.44,
      "cues": [
        {
          "tStart": 0,
          "tEnd": 11.7,
          "cueLabel": "Sign-Flip Trap",
          "subtitle": "Here's a classic trap! If [[m₁ = 1/2]], just flipping the sign to [[m₂ = −1/2]] is NOT 90° — their product is [[−0.25 ≠ −1]]!",
          "set": {
            "phase": "perp",
            "m1": 0.5,
            "c1": 0,
            "m2": -0.5,
            "c2": 0,
            "kineticDemo": false
          },
          "tutorStage": "pop-in",
          "tutorMood": "warn",
          "spotlight": {
            "x": 0,
            "y": 0,
            "color": "pink",
            "badgeZh": "陷阱：m₁m₂ = −0.25 ≠ −1",
            "badgeEn": "Trap: m₁m₂ = −0.25 ≠ −1"
          }
        },
        {
          "tStart": 11.7,
          "tEnd": 25.848,
          "cueLabel": "Lock 90°",
          "subtitle": "You need the negative reciprocal — flip and negate to [[m₂ = −2]]! Watch it snap cleanly into [[90°]], where [[m₁ × m₂ = −1]].",
          "set": {
            "phase": "perp",
            "m1": 0.5,
            "c1": 0,
            "m2": -2,
            "c2": 0,
            "kineticDemo": false
          },
          "tween": true,
          "tweenDur": 2.2,
          "tweenDelay": 0.45,
          "tutorStage": "eureka",
          "tutorMood": "eureka",
          "spotlight": {
            "x": 0,
            "y": 0,
            "color": "green",
            "badgeZh": "90° · m₁m₂ = −1",
            "badgeEn": "90° · m₁m₂ = −1"
          }
        },
        {
          "tStart": 25.848,
          "tEnd": 40.44,
          "cueLabel": "Drop Foot F",
          "subtitle": "Back to hero centre [[O(3, 4)]]: drop a perpendicular to [[3x + 4y = 0]]. It hits foot [[F(0, 0)]] with an exact shortest distance of [[d = 5]]!",
          "set": {
            "phase": "foot",
            "m1": -0.75,
            "c1": 0,
            "px": 3,
            "py": 4,
            "kineticDemo": false
          },
          "heroGhost": true,
          "tutorStage": "hop",
          "spotlight": {
            "x": 0,
            "y": 0,
            "color": "gold",
            "badgeZh": "垂足 F(0,0) · 最短 d = 5",
            "badgeEn": "Foot F(0,0) · Shortest d = 5"
          }
        }
      ]
    }
  },
  "s4": {
    "audioMode": "mp3",
    "chapterCard": {
      "zh": {
        "kicker": "第 5 章",
        "title": "圓方程與相切",
        "sub": "由剛才 d = 5 原地掃出主角圓，再證 F(0,0) 相切"
      },
      "en": {
        "kicker": "Chapter 5",
        "title": "Circle Equation",
        "sub": "From d = 5 directly to Hero Circle tangency at F(0,0)"
      }
    },
    "zh": {
      "durationSec": 44.16,
      "cues": [
        {
          "tStart": 0,
          "tEnd": 17.764,
          "cueLabel": "主角圓實體化",
          "subtitle": "拎啱啱嗰段 [[d = 5]] 做半徑掃一圈，主角圓又返嚟喇！標準式係 [[(x − 3)² + (y − 4)² = 25]]，展開就係 [[x² + y² − 6x − 8y = 0]]。",
          "set": {
            "phase": "general",
            "D": -6,
            "E": -8,
            "F": 0,
            "leadCoeff": 1,
            "kineticDemo": false
          },
          "heroGhost": true,
          "tutorStage": "fly-in",
          "spotlight": {
            "x": 3,
            "y": 4,
            "color": "gold",
            "badgeZh": "主角圓 O(3,4), r=5",
            "badgeEn": "Hero O(3,4), r=5"
          }
        },
        {
          "tStart": 17.764,
          "tEnd": 32.199,
          "cueLabel": "推近鎖定相切",
          "subtitle": "而家將直線 [[3x + 4y = c]] 由圓外面慢慢推入去。一掂到 [[F(0, 0)]] 就停——圓心距離 [[d = r = 5]]，啱啱好 [[90°]] 相切，[[Δ = 0]]！",
          "set": {
            "phase": "line",
            "lineKind": "slope",
            "lineCx": 3,
            "lineCy": 4,
            "lineCr": 5,
            "lineM": -0.75,
            "lineB": 0,
            "kineticDemo": false
          },
          "heroGhost": true,
          "tutorStage": "eureka",
          "tutorMood": "eureka",
          "spotlight": {
            "dynamic": "s4-tangent",
            "color": "green",
            "badgeZh": "d = r = 5 · 90° 相切！",
            "badgeEn": "d = r = 5 · 90° Tangent!"
          }
        },
        {
          "tStart": 32.199,
          "tEnd": 44.16,
          "cueLabel": "切線變直徑",
          "subtitle": "如果唔停、繼續推入去穿過圓心 [[O(3, 4)]] 會點呢？一個切點會即刻拆開變兩個交點（[[Δ > 0]]），條線就變成呢隻圓嘅[[直徑]]！",
          "set": {
            "phase": "line",
            "lineKind": "slope",
            "lineCx": 3,
            "lineCy": 4,
            "lineCr": 5,
            "lineM": -0.75,
            "lineB": 6.25,
            "kineticDemo": false
          },
          "tween": true,
          "tweenDur": 2.2,
          "tweenDelay": 0.6,
          "heroGhost": true,
          "tutorStage": "hop",
          "spotlight": {
            "dynamic": "s4-secant",
            "color": "gold",
            "badgeZh": "Δ > 0 · 割線變直徑",
            "badgeEn": "Δ > 0 · Secant → Diameter"
          }
        }
      ]
    },
    "en": {
      "durationSec": 46.296,
      "cues": [
        {
          "tStart": 0,
          "tEnd": 20.368,
          "cueLabel": "Hero Circle Eq.",
          "subtitle": "Use that exact [[d = 5]] as the radius and our hero circle returns! Standard form [[(x − 3)² + (y − 4)² = 25]] expands to [[x² + y² − 6x − 8y = 0]].",
          "set": {
            "phase": "general",
            "D": -6,
            "E": -8,
            "F": 0,
            "leadCoeff": 1,
            "kineticDemo": false
          },
          "heroGhost": true,
          "tutorStage": "fly-in",
          "spotlight": {
            "x": 3,
            "y": 4,
            "color": "gold",
            "badgeZh": "主角圓 O(3,4), r=5",
            "badgeEn": "Hero O(3,4), r=5"
          }
        },
        {
          "tStart": 20.368,
          "tEnd": 35.351,
          "cueLabel": "Lock Tangent",
          "subtitle": "Now slide [[3x + 4y = c]] inward from outside the circle. Stop right at [[F(0, 0)]]: [[d = r = 5]] locks a [[90°]] tangent where [[Δ = 0]]!",
          "set": {
            "phase": "line",
            "lineKind": "slope",
            "lineCx": 3,
            "lineCy": 4,
            "lineCr": 5,
            "lineM": -0.75,
            "lineB": 0,
            "kineticDemo": false
          },
          "heroGhost": true,
          "tutorStage": "eureka",
          "tutorMood": "eureka",
          "spotlight": {
            "dynamic": "s4-tangent",
            "color": "green",
            "badgeZh": "d = r = 5 · 90° 相切！",
            "badgeEn": "d = r = 5 · 90° Tangent!"
          }
        },
        {
          "tStart": 35.351,
          "tEnd": 46.296,
          "cueLabel": "Secant → Diameter",
          "subtitle": "Keep pushing straight through centre [[O(3, 4)]] — that single tangent point splits into two hits ([[Δ > 0]]), turning the line into a [[diameter]]!",
          "set": {
            "phase": "line",
            "lineKind": "slope",
            "lineCx": 3,
            "lineCy": 4,
            "lineCr": 5,
            "lineM": -0.75,
            "lineB": 6.25,
            "kineticDemo": false
          },
          "tween": true,
          "tweenDur": 2.2,
          "tweenDelay": 0.6,
          "heroGhost": true,
          "tutorStage": "hop",
          "spotlight": {
            "dynamic": "s4-secant",
            "color": "gold",
            "badgeZh": "Δ > 0 · 割線變直徑",
            "badgeEn": "Δ > 0 · Secant → Diameter"
          }
        }
      ]
    }
  },
  "s5": {
    "audioMode": "mp3",
    "chapterCard": {
      "zh": {
        "kicker": "第 6 章",
        "title": "直徑出內圓",
        "sub": "原地把上章直徑轉正至 B(6,0)–C(0,8)，停落 A(0,0) 出雙圓"
      },
      "en": {
        "kicker": "Chapter 6",
        "title": "Diameter & Incircle",
        "sub": "Rotate the diameter to B(6,0)–C(0,8) & dock at A(0,0)"
      }
    },
    "zh": {
      "durationSec": 42.336,
      "cues": [
        {
          "tStart": 0,
          "tEnd": 15.631,
          "cueLabel": "直徑對 90°",
          "subtitle": "將條直徑轉正去 [[B(6, 0)]] 同 [[C(0, 8)]]——記住兩端係空心唔包架！無論 [[P]] 點郁，夾角永遠係 [[90°]]，最後停落 [[A(0, 0)]]！",
          "set": {
            "phase": "thales",
            "locusAx": 6,
            "locusAy": 0,
            "locusBx": 0,
            "locusBy": 8,
            "px": 0,
            "py": 0,
            "kineticDemo": true
          },
          "heroGhost": true,
          "tutorStage": "fly-in",
          "spotlight": {
            "dynamic": "s5-thales-p",
            "color": "green",
            "badgeZh": "∠BAC = 90° · 6–8–10！",
            "badgeEn": "∠BAC = 90° · 6–8–10!"
          }
        },
        {
          "tStart": 15.631,
          "tEnd": 30.293,
          "cueLabel": "6-8-10 外接圓",
          "subtitle": "一停落 [[A(0, 0)]]，就砌出經典 [[6–8–10]] 直角三角形！斜邊 [[BC = 10]] 就係主角[[外接圓]]直徑，所以圓心喺 [[O(3, 4)]]、半徑 [[R = 5]]。",
          "set": {
            "phase": "incircle",
            "rtB": 6,
            "rtC": 8,
            "kineticDemo": false
          },
          "heroGhost": true,
          "tutorStage": "hop",
          "spotlight": {
            "x": 3,
            "y": 4,
            "color": "gold",
            "badgeZh": "主角外接圓 O(3,4), R=5",
            "badgeEn": "Hero Circumcircle R=5"
          }
        },
        {
          "tStart": 30.293,
          "tEnd": 42.336,
          "cueLabel": "三切線出內圓",
          "subtitle": "再望入三角形裡面：標出內心 [[I(2, 2)]]，向三條邊畫出三條垂直半徑，就可以充起一個貼齊三邊嘅[[內切圓 r = 2]]！",
          "set": {
            "phase": "incircle",
            "rtB": 6,
            "rtC": 8,
            "kineticDemo": false
          },
          "heroGhost": true,
          "tutorStage": "eureka",
          "tutorMood": "eureka",
          "spotlight": {
            "x": 2,
            "y": 2,
            "color": "green",
            "badgeZh": "內切圓 I(2,2), r=2",
            "badgeEn": "Incircle I(2,2), r=2"
          }
        }
      ]
    },
    "en": {
      "durationSec": 42.384,
      "cues": [
        {
          "tStart": 0,
          "tEnd": 15.639,
          "cueLabel": "Diameter 90°",
          "subtitle": "Turn that diameter to [[B(6, 0)]] and [[C(0, 8)]] — remember the hollow endpoints are excluded! As [[P]] glides around, the angle stays [[90°]] all the way to [[A(0, 0)]].",
          "set": {
            "phase": "thales",
            "locusAx": 6,
            "locusAy": 0,
            "locusBx": 0,
            "locusBy": 8,
            "px": 0,
            "py": 0,
            "kineticDemo": true
          },
          "heroGhost": true,
          "tutorStage": "fly-in",
          "spotlight": {
            "dynamic": "s5-thales-p",
            "color": "green",
            "badgeZh": "∠BAC = 90° · 6–8–10！",
            "badgeEn": "∠BAC = 90° · 6–8–10!"
          }
        },
        {
          "tStart": 15.639,
          "tEnd": 28.993,
          "cueLabel": "6-8-10 Circumcircle",
          "subtitle": "Landing at [[A(0, 0)]] builds the classic [[6–8–10]] right triangle! Hypotenuse [[BC = 10]] is our [[circumcircle]] diameter, giving centre [[O(3, 4)]] and [[R = 5]].",
          "set": {
            "phase": "incircle",
            "rtB": 6,
            "rtC": 8,
            "kineticDemo": false
          },
          "heroGhost": true,
          "tutorStage": "hop",
          "spotlight": {
            "x": 3,
            "y": 4,
            "color": "gold",
            "badgeZh": "主角外接圓 O(3,4), R=5",
            "badgeEn": "Hero Circumcircle R=5"
          }
        },
        {
          "tStart": 28.993,
          "tEnd": 42.384,
          "cueLabel": "3 Tangents → Incircle",
          "subtitle": "Now look inside the triangle: spot incentre [[I(2, 2)]], drop three perpendicular radii to the sides, and inflate the [[inscribed circle]] (incircle) of radius [[r = 2]]!",
          "set": {
            "phase": "incircle",
            "rtB": 6,
            "rtC": 8,
            "kineticDemo": false
          },
          "heroGhost": true,
          "tutorStage": "eureka",
          "tutorMood": "eureka",
          "spotlight": {
            "x": 2,
            "y": 2,
            "color": "green",
            "badgeZh": "內切圓 I(2,2), r=2",
            "badgeEn": "Incircle I(2,2), r=2"
          }
        }
      ]
    }
  },
  "s6": {
    "audioMode": "mp3",
    "chapterCard": {
      "zh": {
        "kicker": "第 7 章 · 大結局",
        "title": "四心大匯聚",
        "sub": "保留上章 O、I 雙圓，直接補齊 G、H 並拉遠破框"
      },
      "en": {
        "kicker": "Chapter 7 · Finale",
        "title": "Four Centres Unite",
        "sub": "Keep O & I from Ch.6, add G & H, then zoom out to break out"
      }
    },
    "zh": {
      "durationSec": 41.208,
      "cues": [
        {
          "tStart": 0,
          "tEnd": 13.288,
          "cueLabel": "四心齊集",
          "subtitle": "嚟到大結局！保留上一站嘅外心 [[O]] 同內心 [[I]]，再畫三條中線標出重心 [[G]]、三條垂直高線標出垂心 [[H]]——三角形[[四心]]正式齊集！",
          "set": {
            "phase": "free",
            "ax": 0,
            "ay": 0,
            "bx": 6,
            "by": 0,
            "cx": 0,
            "cy": 8,
            "showAll": true,
            "euler": 1,
            "active": "O"
          },
          "heroGhost": true,
          "tutorStage": "fly-in",
          "spotlight": {
            "x": 3,
            "y": 4,
            "color": "gold"
          }
        },
        {
          "tStart": 13.288,
          "tEnd": 24.196,
          "cueLabel": "連成歐拉線",
          "subtitle": "最神奇嘅係望下 [[H]]、[[G]]、[[O]] 呢三點：佢哋永遠排成一直線，就係比例 [[2 : 1]] 嘅[[歐拉線]]！",
          "set": {
            "phase": "free",
            "ax": 0,
            "ay": 0,
            "bx": 6,
            "by": 0,
            "cx": 0,
            "cy": 8,
            "showAll": true,
            "euler": 1,
            "active": "O"
          },
          "heroGhost": true,
          "tutorStage": "eureka",
          "tutorMood": "eureka",
          "spotlight": {
            "x": 2,
            "y": 2.6666666666666665,
            "color": "gold",
            "badgeZh": "歐拉線 H—G—O (2:1)",
            "badgeEn": "Euler Line H—G—O (2:1)"
          }
        },
        {
          "tStart": 24.196,
          "tEnd": 41.208,
          "cueLabel": "鈍角破框反轉",
          "subtitle": "最後睇埋經典考試陷阱！將頂點 [[C]] 拉成鈍角——外心 [[O]] 同垂心 [[H]] 會齊齊飛出三角形外面，但依然死貼歐拉線！睇完就可以自己拖拉頂點試玩喇。",
          "set": {
            "phase": "free",
            "ax": 0,
            "ay": 0,
            "bx": 6,
            "by": 0,
            "cx": -2.5,
            "cy": 5,
            "showAll": true,
            "euler": 1,
            "active": "O"
          },
          "tween": true,
          "tweenDur": 2.8,
          "tweenDelay": 0.9,
          "tutorStage": "pop-in",
          "tutorMood": "warn",
          "spotlight": {
            "dynamic": "s6-obtuse-out",
            "color": "pink",
            "badgeZh": "O、H 飛出界外！",
            "badgeEn": "O & H Fly Outside!"
          }
        }
      ]
    },
    "en": {
      "durationSec": 44.352,
      "cues": [
        {
          "tStart": 0,
          "tEnd": 15.134,
          "cueLabel": "Unite O, I, G, H",
          "subtitle": "Welcome to the finale! Keep [[O]] and [[I]] from Chapter 6, add three medians for centroid [[G]] and three altitudes for orthocentre [[H]] — all [[four centres]] unite!",
          "set": {
            "phase": "free",
            "ax": 0,
            "ay": 0,
            "bx": 6,
            "by": 0,
            "cx": 0,
            "cy": 8,
            "showAll": true,
            "euler": 1,
            "active": "O"
          },
          "heroGhost": true,
          "tutorStage": "fly-in",
          "spotlight": {
            "x": 3,
            "y": 4,
            "color": "gold"
          }
        },
        {
          "tStart": 15.134,
          "tEnd": 28.325,
          "cueLabel": "Draw Euler Line",
          "subtitle": "Here's the magic: look at [[H]], [[G]], and [[O]] — they always line up in one straight golden line, the [[2 : 1 Euler line]]!",
          "set": {
            "phase": "free",
            "ax": 0,
            "ay": 0,
            "bx": 6,
            "by": 0,
            "cx": 0,
            "cy": 8,
            "showAll": true,
            "euler": 1,
            "active": "O"
          },
          "heroGhost": true,
          "tutorStage": "eureka",
          "tutorMood": "eureka",
          "spotlight": {
            "x": 2,
            "y": 2.6666666666666665,
            "color": "gold",
            "badgeZh": "歐拉線 H—G—O (2:1)",
            "badgeEn": "Euler Line H—G—O (2:1)"
          }
        },
        {
          "tStart": 28.325,
          "tEnd": 44.352,
          "cueLabel": "Obtuse Breakout",
          "subtitle": "One last exam trap! Drag vertex [[C]] to make an obtuse triangle — [[O]] and [[H]] both fly outside, yet stay glued to the Euler line! Now go ahead and drag the vertices yourself.",
          "set": {
            "phase": "free",
            "ax": 0,
            "ay": 0,
            "bx": 6,
            "by": 0,
            "cx": -2.5,
            "cy": 5,
            "showAll": true,
            "euler": 1,
            "active": "O"
          },
          "tween": true,
          "tweenDur": 2.8,
          "tweenDelay": 0.9,
          "tutorStage": "pop-in",
          "tutorMood": "warn",
          "spotlight": {
            "dynamic": "s6-obtuse-out",
            "color": "pink",
            "badgeZh": "O、H 飛出界外！",
            "badgeEn": "O & H Fly Outside!"
          }
        }
      ]
    }
  }
};

export function getTourTimeline(sceneId, lang = 'zh') {
  const entry = TOUR_TIMELINES[sceneId] || TOUR_TIMELINES.s0;
  const lng = lang === 'en' ? 'en' : 'zh';
  const branch = entry[lng] || entry.zh;
  return { audioMode: entry.audioMode || 'mp3', ...branch };
}

export function getTourChapterCard(sceneId, lang = 'zh') {
  const entry = TOUR_TIMELINES[sceneId] || TOUR_TIMELINES.s0;
  const lng = lang === 'en' ? 'en' : 'zh';
  const card = (entry.chapterCard && (entry.chapterCard[lng] || entry.chapterCard.zh)) || null;
  if (card) return { kicker: card.kicker, title: card.title, sub: card.sub };
  return { kicker: '', title: '', sub: '' };
}

export function getTourCueAtTime(sceneId, lang = 'zh', timeSec = 0) {
  const tl = getTourTimeline(sceneId, lang);
  const cues = tl.cues || [];
  if (!cues.length) return { index: 0, cue: null, timeline: tl };
  const t = Math.max(0, Math.min(tl.durationSec, Number(timeSec) || 0));
  for (let i = 0; i < cues.length; i++) {
    if (t < cues[i].tEnd || i === cues.length - 1) {
      return { index: i, cue: cues[i], timeline: tl };
    }
  }
  return { index: cues.length - 1, cue: cues[cues.length - 1], timeline: tl };
}

export function getTourCueWeights(sceneId, lang = 'zh') {
  const tl = getTourTimeline(sceneId, lang);
  return (tl.cues || []).map((c) => Math.max(0.1, c.tEnd - c.tStart));
}

export function getTourCueStartFrac(sceneId, lang = 'zh', idx = 0) {
  const tl = getTourTimeline(sceneId, lang);
  const c = (tl.cues || [])[Math.max(0, Math.min((tl.cues || []).length - 1, idx))];
  return c ? c.tStart / Math.max(0.1, tl.durationSec) : 0;
}

export function getTourCueEndFrac(sceneId, lang = 'zh', idx = 0) {
  const tl = getTourTimeline(sceneId, lang);
  const c = (tl.cues || [])[Math.max(0, Math.min((tl.cues || []).length - 1, idx))];
  return c ? c.tEnd / Math.max(0.1, tl.durationSec) : 1;
}
