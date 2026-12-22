# 跳舞 Live

用 iPad 鏡頭玩的跳舞遊戲。跟著教練擺動作，鏡頭即時偵測骨架並評分。

**立即玩：https://timemap26-sudo.github.io/dance_live/**（用 iPad 的 Safari 開啟，並允許使用鏡頭）

## 怎樣玩

1. iPad 打橫放穩，退後約 2 米，讓鏡頭看到頭和腳。地方不夠可選「上半身」。快要出鏡時，畫面會用箭頭叫你移回來。
   如果畫面會自動放大或跟著人移動，請在控制中心關掉「人物居中」，視角會較闊。
2. 選歌、難度和人數，按「開始跳舞」。
3. 舉高雙手開始，不用走回去按螢幕。
4. 下方的小人到達圓圈時，擺出同一個動作（像照鏡一樣）。金色星形的動作分數加倍。
   **雙腳是黃色的小人是腳步動作**（側點、提膝、後踢、滑步），以腳計分，只做手不會過關。
5. 跳完後，舉右手再跳一次，舉左手選其他歌。

加到主畫面（分享 › 加入主畫面）便可全螢幕玩。

## 歌單

全部是原創音樂，由程式即時合成。

| 歌 | 風格 | 每分鐘拍數 |
| --- | --- | --- |
| 心跳糖果 | 甜美 K-pop | 122 |
| 黑桃女王 | 型格 K-pop | 102 |
| 星光出道 | 熱血 K-pop | 126 |
| 街角節拍 | 放克街舞 | 108 |
| 雪夜派對 | 聖誕鈴聲 | 118 |
| 夜市迪斯可 | 閃亮的士高 | 114 |
| 太空漫步 | 慢板電子 | 98 |
| 熱浪派對 | 快板拉丁 | 128 |

## 私隱

骨架偵測全部在裝置上進行。頁面的 Content Security Policy 只准連到本站，鏡頭影像不會上傳；成績頁的相片只留在記憶體。

## 開發

純 HTML / CSS / ES modules，沒有建置步驟。

```bash
npm start
```

```bash
npm test
```

| 檔案 | 內容 |
| --- | --- |
| `js/poses.js` | 姿勢資料、肢體角度、評分標準 |
| `js/chart.js` | 編舞（樂句與動作）、難度、計分 |
| `js/songs.js` | 八首歌的資料：和弦、旋律、舞步、角色 |
| `js/synth.js` | 音樂合成器與各種曲風的編曲 |
| `js/tracker.js` | 鏡頭與 MediaPipe 骨架偵測 |
| `js/framing.js` | 畫面排版、玩家站位提示 |
| `js/figure.js`、`js/stage.js` | 教練角色與畫面 |
| `js/main.js` | 遊戲流程 |

網址加 `?debug` 會顯示偵測速度。改了介面文字後，要用 `tools/build-fonts.py` 重做字型子集。

## 第三方

- [MediaPipe Tasks Vision](https://www.npmjs.com/package/@mediapipe/tasks-vision) 1.2.3 與 Pose Landmarker Lite 模型（Apache 2.0）
- [Dela Gothic One](https://fonts.google.com/specimen/Dela+Gothic+One) 字型（SIL OFL 1.1）
