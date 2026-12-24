# OffNight — 睡前緩衝與作息節奏

專為現代人設計的深色系睡前緩衝與作息節奏陪伴應用，提供智慧睡眠目標圓環、Me-Time 儀式編排、數位斷捨離與溫柔護眼調節。所有設定與紀錄皆儲存於瀏覽器 `localStorage`，無須後端即可直接運行與部署。

## 功能總覽

- **今晚（Tonight）**：智慧睡眠目標圓環，拖曳或微調入睡／起床時間，設定提醒方式與啟動睡前緩衝。
- **儀式（Ritual）**：編排 Me-Time 睡前儀式清單、自訂模組與白噪音聲景。
- **專注（Focus）**：護眼色溫調節（2700K–4500K 暖色濾鏡）與睡眠小撇步。
- **紀錄（Insights）**：檢視並更新每週睡眠時間與緩衝紀錄。
- **沉浸式緩衝模式（Immersive Overlay）**：全螢幕倒數、聲景播放與晨間記錄流程。

## 技術棧

- **前端框架**：React 19 + TypeScript 7
- **建置工具**：Vite 8
- **樣式**：Tailwind CSS 4（`@tailwindcss/vite`）
- **圖示**：Lucide React
- **部署**：GitHub Actions → GitHub Pages

## 專案目錄結構

```text
Off-Night-main/
├── .github/
│   └── workflows/
│       └── deploy.yml      # GitHub Pages 自動建置與部署流程
├── design/                 # 原始設計稿參考檔
├── src/
│   ├── components/         # UI 元件（TonightView、RitualView、FocusView 等）
│   ├── data/               # 預設資料與 localStorage 讀寫
│   ├── utils/              # 時間計算與音效引擎
│   ├── App.tsx             # 主應用程式
│   ├── index.css           # Tailwind CSS 主題與全域樣式
│   ├── main.tsx            # 進入點
│   └── types.ts            # TypeScript 型別定義
├── .env.example            # 環境變數範本（實際金鑰請放在 .env，勿提交）
├── .gitignore              # Git 忽略規則
├── index.html              # HTML 入口
├── metadata.json           # 專案中繼資訊
├── package.json            # 套件與腳本設定
├── package-lock.json       # 依賴版本鎖定檔（請保留供 npm ci 使用）
├── tsconfig.json           # TypeScript 設定
└── vite.config.ts          # Vite 設定
```

## 本機開發操作

### 環境需求

- Node.js `>=22.12.0`（或 `^20.19.0`；GitHub Actions 預設使用 Node.js 22 LTS）
- npm

### 安裝與啟動

```bash
# 1. 安裝相依套件（確認位於含有 package.json 的根目錄）
npm install

# 2. 啟動開發伺服器（預設 http://localhost:3000/）
npm run dev
```

### 常用指令

| 指令 | 說明 |
| --- | --- |
| `npm run dev` | 啟動 Vite 開發伺服器（port `3000`，支援區域網路存取 `--host=0.0.0.0`） |
| `npm run lint` | 執行 TypeScript 型別檢查（`tsc --noEmit`） |
| `npm run build` | 建置正式版靜態檔案至 `dist/` |
| `npm run preview` | 本機預覽 `dist/` 建置結果 |
| `npm run clean` | 跨平台刪除 `dist/` 與 `server.js` |

### 環境變數與隱私檔

目前前端可獨立運行；若後續要串接後端 Gemini API，請先複製範本檔並填入自己的金鑰：

```bash
cp .env.example .env
```

Windows PowerShell：

```powershell
Copy-Item .env.example .env
```

> `.env` 與各類金鑰檔已被 `.gitignore` 排除，切勿將真實 API Key 提交至 GitHub。

## 本次設定與修正紀錄

### 1. `package.json` 調整與套件安裝

- 將 `name` 由 `react-example` 更新為 `off-night`。
- 將 `esbuild` 由 `^0.25.0` 升級至 `^0.28.0`，解決與 `vite@8.4.6` 的 peer dependency 衝突（`ERESOLVE`：Vite 8 要求 `esbuild@"^0.27.0 || ^0.28.0"`）。
- 將 `clean` 腳本改寫為跨平台的 Node.js 指令，避免 Windows 環境下 `rm -rf` 無法執行。
- 已完成 `npm install`（0 已知漏洞），並確認 `npm run lint`、`npm run build` 與 `npm run dev`（`http://localhost:3000/` 回應 `200 OK`）皆可正常運作。

### 2. `.gitignore` 設計

已強化 [`.gitignore`](.gitignore) 以避免上傳不必要的檔案與敏感資訊，主要排除：

- **依賴套件**：`node_modules/`、`.pnp*`（保留 `package-lock.json` 供 CI 的 `npm ci` 使用）
- **建置與快取**：`dist/`、`dist-ssr/`、`build/`、`server.js`、`coverage/`、`.vite/`、`.cache/`、`.turbo/`、`*.tsbuildinfo`
- **隱私與金鑰**：`.env`、`.env.*`（例外保留 `.env.example`）、`*.local`、`*.pem`、`*.key`、`*.cert`、`*.crt`、`*.p12`、`*.pfx`、`secrets.*`
- **紀錄與暫存檔**：`logs/`、`*.log`、各套件管理器 debug log、`*.tmp`、`*.temp`、`*.bak`、`*.swp`、`*.swo`、`*~`
- **系統與編輯器檔**：`.DS_Store`、`Thumbs.db`、`Desktop.ini`、`$RECYCLE.BIN/`、`.vscode/*`（例外保留 `extensions.json`）、`.idea/` 等

### 3. GitHub Actions 自動部署（GitHub Pages）

已建立 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)，流程包含：

1. **觸發條件**：推送至 `main` 分支時自動執行，也可在 GitHub 的 **Actions** 分頁手動觸發（`workflow_dispatch`）。
2. **建置工作（`build`）**：
   - 使用 `actions/checkout@v4` 與 `actions/setup-node@v4`（Node.js 22 + npm 快取）
   - 執行 `actions/configure-pages@v5` 自動取得對應的 `base_path`
   - 執行 `npm ci`（依據 `package-lock.json` 穩定安裝）
   - 執行 `npm run lint` 進行型別檢查
   - 動態計算 `BASE_PATH` 後執行 `npm run build -- --base="$BASE_PATH"`，同時相容 Project Pages（`https://<user>.github.io/<repo>/`）、User/Org Pages 與自訂網域
   - 使用 `actions/upload-pages-artifact@v3` 上傳 `dist/`
3. **部署工作（`deploy`）**：
   - 使用 `actions/deploy-pages@v4` 部署至 `github-pages` 環境並輸出上線網址。

## 部署至 GitHub Pages 步驟

1. **確認位於專案根目錄（`C:\Off-Night-main`，已與 `package.json`、`.github`、`.gitignore` 同層）並初始化 Git**：

   ```bash
   git init -b main
   git add .
   git status   # 確認沒有 node_modules/、dist/、.env 等檔案
   git commit -m "chore: setup package, gitignore, GitHub Actions, and README"
   ```

2. **建立 GitHub Repository 並推送程式碼**：

   ```bash
   git remote add origin https://github.com/<你的帳號>/<你的倉庫名稱>.git
   git push -u origin main
   ```

3. **開啟 GitHub Pages 設定**：
   - 前往 GitHub Repository 的 **Settings → Pages**
   - 在 **Build and deployment → Source** 選擇 **GitHub Actions**

4. **等待自動部署完成**：
   - 前往 **Actions** 分頁查看 `Deploy OffNight to GitHub Pages` 執行狀態
   - 部署完成後，即可在該次執行結果或 **Settings → Pages** 看到上線網址：`https://<你的帳號>.github.io/<你的倉庫名稱>/`

> 若你的預設分支名稱不是 `main`（例如 `master`），請同步修改 `.github/workflows/deploy.yml` 中的 `on.push.branches`。

## 注意事項

- 建置或啟動時 Vite 會顯示 `__dirname` 提示（位於 `vite.config.ts:22`），為未來新版 Vite 的棄用提醒，目前不影響開發與部署。
- npm 11 執行安裝時可能提示 `@google/genai`、`esbuild`、`protobufjs` 有 install script 尚未加入 `allowScripts`，目前建置與執行皆正常。
- 已將原本解壓縮產生的雙層 `Off-Night-main/Off-Night-main` 目錄攤平至最外層 `C:\Off-Night-main`，確保 `.github/workflows/deploy.yml`、`.gitignore`、`package.json` 與 `package-lock.json` 皆位於倉庫根目錄。
- 本專案目前保留 `package.json` 中的 `@google/genai`、`express`、`dotenv`、`tsx` 等套件（依 `metadata.json` 標記預留後端擴充），前端 GitHub Pages 部署不會打包這些後端套件。
