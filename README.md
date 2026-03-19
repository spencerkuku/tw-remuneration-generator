# 勞務報酬單試算工具

> 以瀏覽器完成台灣勞務報酬單試算、分期計算與 PDF 匯出，協助行政/會計流程更快速。

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

## 專案簡介

本專案是以 **React + TypeScript + Vite** 開發的前端工具，提供以下核心能力：

- 依據所得類別、國籍別、扣繳門檻自動計算：
	- 支領金額
	- 代扣所得稅
	- 二代健保補充保費
	- 支領淨額
- 支援多期分期比例設定與總額拆分
- 支援「試算」與「真實資料」雙模式，並可由試算一鍵帶入真實模式
- 產生可列印的勞務報酬單 PDF（A4）
- 可上傳證件影像並自動加上浮水印（限定用途）

## 功能特色

- **雙模式工作流**：先試算、後填真實資料，降低填寫與核對成本
- **分期明細總覽**：每期金額、扣稅、健保、淨額一目了然
- **即時輸入驗證**：本國籍身分證字號格式檢核
- **在地化金額格式**：TWD 貨幣顯示
- **純前端執行**：無需後端即可在本機使用
- **本機持久化**：使用 `localStorage` 保留輸入資料

## 稅務規則（目前內建）

目前專案內建稅則年度為 `115` 年（見 `src/constants/taxRules.ts`）：

- 居住者（本國籍 / 外籍在台滿 183 天）
	- `50` 薪資所得：達 `90,501` 扣 `5%`
	- `9A` / `9B` 執行業務或稿費：`> 20,010` 扣 `10%`
	- 二代健保補充保費：`2.11%`
		- 薪資門檻 `>= 29,500`
		- 執行業務/稿費門檻 `>= 20,000`
		- 若勾選「已提供職業工會健保加保證明」則不扣
- 非居住者（外籍在台未滿 183 天）
	- `50` 薪資所得：
		- `<= 44,250` 扣 `6%`
		- `> 44,250` 扣 `18%`
	- `9A` / `92`：扣 `20%`
	- `9B`：`<= 5,000` 不扣，`> 5,000` 扣 `20%`

## 技術棧

- React 19
- TypeScript
- Vite 6
- Tailwind CSS 4
- html2canvas + jsPDF（PDF 匯出）
- react-hot-toast（通知訊息）
- lucide-react（圖示）

## 快速開始

### 1. 環境需求

- Node.js `>= 18`（建議使用 20 LTS）
- npm `>= 10`

### 2. 安裝依賴

```bash
npm install
```

### 3. 啟動開發模式

```bash
npm run dev
```

預設會啟動在：`http://localhost:3000`

### 4. 打包與預覽

```bash
npm run build
npm run preview
```

### 5. 型別檢查

```bash
npm run lint
```

## 使用流程

1. 在「試算」頁籤輸入：金額、國籍、所得類別、分期比例
2. 確認比例總和為 `100%`
3. 切到「真實資料」頁籤，選擇是否從試算帶入金額與分期
4. 補齊給付單位、所得人、匯款資訊與（選填）證件影像
5. 預覽每一期報酬單，確認內容後下載 PDF

## 專案結構

```text
.
├─ src/
│  ├─ App.tsx                    # 主畫面、試算流程、PDF 下載流程
│  ├─ components/
│  │  └─ ReceiptTemplate.tsx     # 報酬單列印模板
│  ├─ constants/
│  │  └─ taxRules.ts             # 稅務規則與門檻
│  ├─ hooks/
│  │  └─ useLocalStorage.ts      # 本機儲存
│  └─ utils/
│     ├─ validators.ts           # 身分證/居留證驗證
│     └─ formatters.ts           # 金額格式化
├─ index.html
├─ vite.config.ts
└─ package.json
```

## 隱私與資料安全

- 本工具目前為前端應用，資料不會主動上傳到伺服器
- 使用者輸入內容（包含上傳後的影像 Base64）會保存在瀏覽器 `localStorage`
- 若在公用電腦使用，請務必於結束後清除網站資料
- 本專案可作為內部流程工具，但請依組織資安要求評估是否可存放個資

## 重要聲明

- 本工具提供之計算結果與格式僅供參考
- 實際扣繳規範請以財政部、健保署最新公告及貴單位會計/稅務規範為準
- 使用者應於下載前自行核對每筆資料與金額

## 貢獻方式

歡迎提交 Issue 與 Pull Request：

1. Fork 專案
2. 建立功能分支
3. 撰寫與測試變更
4. 送出 Pull Request，描述變更動機與影響

## 授權

本專案採用 MIT License 授權。詳細內容請參考 [LICENSE](LICENSE)。
