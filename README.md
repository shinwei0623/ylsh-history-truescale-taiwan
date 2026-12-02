# TrueScale Taiwan — 台灣真實比例尺與地圖投影互動實驗室

互動式地圖投影與真實面積對比教學平台，透過即時球面旋轉與麥卡托／等積投影演算法，讓使用者將「台灣」拖曳至世界任何經緯度，直觀觀察高緯度面積膨脹錯覺與各國真實面積落差。

## 主要功能

- **極簡體驗模式**：純淨滿版世界地圖與國界線，點擊任意國家或拖曳台灣，即時依緯度比例放大並顯示面積倍數。
- **多種地圖投影即時切換與對照**：支援麥卡托（Mercator）、莫爾威德等積（Mollweide）、高爾-彼得斯等積（Gall-Peters）、羅賓森（Robinson）、等距圓柱（Equirectangular）與 3D 真實地球儀（Orthographic）。
- **三大教學年齡層視覺主題**：
  - **國小（卡皮扒拉探險風格）**：親切插畫與生活化比喻。
  - **國中（地理課本圖解風格）**：搭配經緯度分帶與比例尺公式 `sec(φ)` / `sec²(φ)`。
  - **高中（中世紀航海捲軸風格）**：古典羊皮紙海圖、羅盤玫瑰與微分幾何測繪解析。
- **雙國重疊對比**：同時拖曳台灣與第二個國家（如格陵蘭、日本、英國、瑞士、俄羅斯、馬達加斯加等），或一鍵移至赤道 `0°` 進行無失真等大比較。
- **歷史領土邊界圖層**：疊加羅馬帝國（117 CE）、蒙古帝國（1279 CE）、大清帝國（1820 CE）、蘇聯（1989 CE）與清代前期台灣府西部行政界。
- **五大地理認知誤區與測驗**：內建「格陵蘭 vs 非洲」、「俄羅斯 vs 非洲」、「挪威 vs 日本」、「台北飛紐約大圓航線」實驗與底索變形圓（Tissot's Indicatrix）切換。

## 本機開發與建置

需求環境：Node.js 20+

```bash
npm install
npm run dev
```

建置靜態網頁發佈檔：

```bash
npm run build
```

## 發佈至 GitHub Pages

本專案已內附 `.github/workflows/deploy.yml`。上傳至 GitHub 後，前往倉庫的 **Settings → Pages → Build and deployment → Source** 選擇 **GitHub Actions**，每次推送至 `main` 分支即會自動建置並公開發佈。

## 資料與開源授權

- 世界國界圖資來自 [Natural Earth / world-atlas](https://github.com/topojson/world-atlas)（Public Domain）。
- 地圖投影幾何運算使用 [d3-geo](https://github.com/d3/d3-geo) 與 [d3-geo-projection](https://github.com/d3/d3-geo-projection)。
- 本專案採 [Apache License 2.0](./LICENSE) 公開授權。
