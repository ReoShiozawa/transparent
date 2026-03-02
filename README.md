# TransparentEditor

Photoshop風のブラウザベース画像背景透過ツールです。  
PHP + JavaScript + HTML + CSS で構築されており、サーバーへのデプロイだけで即座に利用できます。

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![PHP](https://img.shields.io/badge/PHP-7.4%2B-777BB4.svg)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2020-F7DF1E.svg)

**English README is available [here](README.en.md)**

---

## 機能

- **自動選択（魔法の杖）** — クリックした色を基準にフラッドフィルで透過
- **消しゴム** — ブラシで手動消去
- **復元ブラシ** — 消した部分を元の画像に戻す
- **許容値調整** — 色の一致範囲を1〜150で指定
- **フェザリング** — エッジをぼかして自然な仕上がりに
- **アンチエイリアス** — エッジを滑らかに処理
- **ズーム / パン** — マウスホイールで拡大縮小、ドラッグでパン
- **履歴管理** — 最大30ステップの Undo / Redo
- **PNG保存** — 透過PNGとしてダウンロード
- **ドラッグ＆ドロップ** — ファイルをキャンバスへドロップして開く

---
## 公開リンク
https://soft.takinoko.net/softapp/touka/

## スクリーンショット

```
┌─────────────────────────────────────────────────────────┐
│ TransparentEditor          [ファイル名]   [開く] [PNG保存] │
├──────┬──────────────────────────────────────┬───────────┤
│      │                                      │ 自動選択  │
│ 自動 │   ████████████████████████████████   │ の設定    │
│ 選択 │   ██   透明化済みエリア（市松）  ██   │ 許容値    │
│ 消しゴ│   ████████████████████████████████   │ フェザー  │
│ 復元 │                                      │ ─────    │
│ ──── │                                      │ カーソル  │
│ 拡大 │                                      │ 情報      │
│ 縮小 │                                      │           │
│ 全体 │                                      │ 画像情報  │
└──────┴──────────────────────────────────────┴───────────┘
│ 準備完了                               [−] 100% [＋]    │
└─────────────────────────────────────────────────────────┘
```

---

## 必要環境

| 項目 | 要件 |
|------|------|
| PHP  | 7.4 以上（GD ライブラリ必須） |
| Web サーバー | Apache 2.4+ / Nginx / PHP 組み込みサーバー |
| ブラウザ | Chrome 90+ / Firefox 88+ / Safari 14+ / Edge 90+ |

GD ライブラリの有効化確認：

```bash
php -r "echo extension_loaded('gd') ? 'GD: OK' : 'GD: 未インストール';"
```

---

## インストール

### 1. リポジトリをクローン

```bash
git clone https://github.com/your-username/transparent-editor.git
cd transparent-editor
```

### 2. 起動方法

#### PHP 組み込みサーバー（開発用）

```bash
php -S localhost:8080
```

ブラウザで `http://localhost:8080` を開きます。

#### Apache / Nginx

ドキュメントルートにファイルを配置するだけで動作します。  
`.htaccess` が自動的にアップロード上限（50MB）を設定します。

#### MAMP / XAMPP

`htdocs/transparent-editor/` にファイルを配置し、  
`http://localhost/transparent-editor/` にアクセスします。

---

## 対応画像形式

| 形式 | 読み込み | 書き出し |
|------|---------|---------|
| PNG  | ✅ | ✅ |
| JPEG | ✅ | PNG に変換 |
| GIF  | ✅ | PNG に変換 |
| WebP | ✅ | PNG に変換 |
| BMP  | ✅ | PNG に変換 |

---

## ショートカットキー

| キー | 操作 |
|------|------|
| `W` | 自動選択ツール |
| `E` | 消しゴムツール |
| `R` | 復元ブラシツール |
| `F` | 全体表示（Fit to view） |
| `+` / `=` | 拡大 |
| `-` | 縮小 |
| `0` | 100% 表示 |
| `Ctrl+Z` / `⌘Z` | 元に戻す |
| `Ctrl+Y` / `⌘⇧Z` | やり直す |
| `Ctrl+S` / `⌘S` | PNG として保存 |

---

## ファイル構成

```
transparent-editor/
├── index.php        ← メインページ（HTML）
├── api.php          ← PHP バックエンド（GD ライブラリ使用）
├── .htaccess        ← Apache 設定
├── css/
│   └── style.css    ← Photoshop 風ダークテーマ
├── js/
│   └── app.js       ← クライアントサイドロジック
├── README.md
└── LICENSE
```

---

## API エンドポイント

サーバーサイド処理が必要な場合に使用できる REST API です。

| エンドポイント | メソッド | 説明 |
|---|---|---|
| `api.php?action=upload` | POST | 画像アップロード |
| `api.php?action=process` | POST | サーバーサイド透過処理 |
| `api.php?action=info` | GET | サーバー環境情報 |

---

## ライセンス

[MIT](LICENSE) © 2026 ReoShiozawa

---

## 貢献

Issue・Pull Request を歓迎します。

1. Fork する
2. フィーチャーブランチを作成 (`git checkout -b feature/amazing-feature`)
3. 変更をコミット (`git commit -m 'Add amazing feature'`)
4. プッシュ (`git push origin feature/amazing-feature`)
5. Pull Request を作成する
