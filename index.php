<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>TransparentEditor - 背景透過ツール</title>
    <link rel="stylesheet" href="css/style.css">
</head>
<body>
    <!-- ヘッダー -->
    <header class="app-header">
        <div class="header-left">
            <div class="app-logo">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                    <rect x="2" y="2" width="9" height="9" rx="1" fill="#4fc3f7"/>
                    <rect x="13" y="2" width="9" height="9" rx="1" fill="#81c784"/>
                    <rect x="2" y="13" width="9" height="9" rx="1" fill="#f06292"/>
                    <rect x="13" y="13" width="9" height="9" rx="1" fill="#ffb74d" opacity="0.4"/>
                </svg>
                <span>TransparentEditor</span>
            </div>
        </div>
        <div class="header-center">
            <span class="filename" id="filename">ファイルを開いてください</span>
        </div>
        <div class="header-right">
            <button class="btn btn-primary" id="openBtn">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
                </svg>
                開く
            </button>
            <button class="btn btn-success" id="downloadBtn" disabled>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                    <polyline points="7 10 12 15 17 10"/>
                    <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                PNG保存
            </button>
            <button class="btn btn-ghost" id="undoBtn" disabled title="元に戻す (Ctrl+Z)">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="9 14 4 9 9 4"/>
                    <path d="M20 20v-7a4 4 0 0 0-4-4H4"/>
                </svg>
            </button>
            <button class="btn btn-ghost" id="redoBtn" disabled title="やり直す (Ctrl+Y)">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="15 14 20 9 15 4"/>
                    <path d="M4 20v-7a4 4 0 0 0 4-4h12"/>
                </svg>
            </button>
        </div>
    </header>

    <div class="app-body">
        <!-- 左ツールバー -->
        <aside class="toolbar">
            <div class="tool-group">
                <button class="tool-btn active" id="tool-wand" data-tool="wand" title="自動選択（魔法の杖）W">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                        <path d="M15 4l5 5-9.5 9.5-5-5L15 4z"/>
                        <line x1="3" y1="21" x2="9" y2="15"/>
                        <line x1="19" y1="3" x2="21" y2="1"/>
                        <line x1="21" y1="8" x2="23" y2="6"/>
                        <line x1="14" y1="1" x2="16" y2="3"/>
                    </svg>
                    <span>自動選択</span>
                </button>
                <button class="tool-btn" id="tool-eraser" data-tool="eraser" title="消しゴム E">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                        <path d="M20 20H7L3 16l13-13 7 7-3 10z"/>
                        <line x1="6" y1="17" x2="18" y2="17"/>
                    </svg>
                    <span>消しゴム</span>
                </button>
                <button class="tool-btn" id="tool-restore" data-tool="restore" title="復元ブラシ R">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                        <circle cx="12" cy="12" r="3"/>
                        <path d="M12 2a10 10 0 1 0 10 10"/>
                        <polyline points="22 2 22 8 16 8"/>
                    </svg>
                    <span>復元</span>
                </button>
            </div>
            <div class="tool-group">
                <button class="tool-btn" id="tool-zoom-in" data-tool="zoom-in" title="ズームイン +">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                        <circle cx="11" cy="11" r="8"/>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                        <line x1="11" y1="8" x2="11" y2="14"/>
                        <line x1="8" y1="11" x2="14" y2="11"/>
                    </svg>
                    <span>拡大</span>
                </button>
                <button class="tool-btn" id="tool-zoom-out" data-tool="zoom-out" title="ズームアウト -">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                        <circle cx="11" cy="11" r="8"/>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                        <line x1="8" y1="11" x2="14" y2="11"/>
                    </svg>
                    <span>縮小</span>
                </button>
                <button class="tool-btn" id="tool-fit" data-tool="fit" title="画面に合わせる F">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                        <polyline points="15 3 21 3 21 9"/>
                        <polyline points="9 21 3 21 3 15"/>
                        <line x1="21" y1="3" x2="14" y2="10"/>
                        <line x1="3" y1="21" x2="10" y2="14"/>
                    </svg>
                    <span>全体表示</span>
                </button>
            </div>
        </aside>

        <!-- メインキャンバスエリア -->
        <main class="canvas-area" id="canvasArea">
            <!-- ドロップゾーン -->
            <div class="drop-zone" id="dropZone">
                <div class="drop-zone-content">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                        <circle cx="8.5" cy="8.5" r="1.5"/>
                        <polyline points="21 15 16 10 5 21"/>
                    </svg>
                    <h2>画像をドロップ</h2>
                    <p>またはクリックしてファイルを選択</p>
                    <p class="formats">対応形式：PNG, JPG, JPEG, GIF, WebP, BMP</p>
                    <button class="btn btn-primary btn-lg" id="dropZoneBtn">ファイルを選択</button>
                </div>
            </div>
            <!-- キャンバスコンテナ -->
            <div class="canvas-container" id="canvasContainer" style="display:none;">
                <canvas id="mainCanvas"></canvas>
                <canvas id="overlayCanvas"></canvas>
            </div>
        </main>

        <!-- 右パネル -->
        <aside class="panel-right">
            <!-- ツール設定 -->
            <div class="panel-section" id="wandSettings">
                <h3 class="panel-title">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="3"/>
                        <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>
                    </svg>
                    自動選択の設定
                </h3>
                <div class="panel-control">
                    <label>許容値</label>
                    <div class="slider-row">
                        <input type="range" id="tolerance" min="1" max="150" value="30" class="slider">
                        <span class="slider-value" id="toleranceVal">30</span>
                    </div>
                </div>
                <div class="panel-control">
                    <label>フェザー（ぼかし）</label>
                    <div class="slider-row">
                        <input type="range" id="feather" min="0" max="10" value="0" class="slider">
                        <span class="slider-value" id="featherVal">0</span>
                    </div>
                </div>
                <div class="panel-control">
                    <label class="checkbox-label">
                        <input type="checkbox" id="contiguous" checked>
                        <span class="checkbox-custom"></span>
                        隣接ピクセルのみ
                    </label>
                </div>
                <div class="panel-control">
                    <label class="checkbox-label">
                        <input type="checkbox" id="antiAlias">
                        <span class="checkbox-custom"></span>
                        アンチエイリアス
                    </label>
                </div>
            </div>

            <div class="panel-section" id="brushSettings" style="display:none;">
                <h3 class="panel-title">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M12 20h9"/>
                        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
                    </svg>
                    ブラシの設定
                </h3>
                <div class="panel-control">
                    <label>ブラシサイズ</label>
                    <div class="slider-row">
                        <input type="range" id="brushSize" min="2" max="100" value="20" class="slider">
                        <span class="slider-value" id="brushSizeVal">20</span>
                    </div>
                </div>
                <div class="panel-control">
                    <label>ブラシの硬さ</label>
                    <div class="slider-row">
                        <input type="range" id="brushHardness" min="0" max="100" value="80" class="slider">
                        <span class="slider-value" id="brushHardnessVal">80</span>
                    </div>
                </div>
                <div class="panel-control">
                    <label>不透明度</label>
                    <div class="slider-row">
                        <input type="range" id="brushOpacity" min="1" max="100" value="100" class="slider">
                        <span class="slider-value" id="brushOpacityVal">100</span>
                    </div>
                </div>
            </div>

            <!-- 色情報 -->
            <div class="panel-section">
                <h3 class="panel-title">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"/>
                        <path d="M12 8v4l3 3"/>
                    </svg>
                    カーソル情報
                </h3>
                <div class="info-grid">
                    <div class="info-item">
                        <span class="info-label">X</span>
                        <span class="info-value" id="cursorX">-</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Y</span>
                        <span class="info-value" id="cursorY">-</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">R</span>
                        <span class="info-value" id="pixelR">-</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">G</span>
                        <span class="info-value" id="pixelG">-</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">B</span>
                        <span class="info-value" id="pixelB">-</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">A</span>
                        <span class="info-value" id="pixelA">-</span>
                    </div>
                </div>
                <div class="color-preview-row">
                    <div class="color-preview" id="colorPreview"></div>
                    <span class="hex-value" id="hexValue">#------</span>
                </div>
            </div>

            <!-- 画像情報 -->
            <div class="panel-section" id="imageInfoPanel">
                <h3 class="panel-title">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="3" y="3" width="18" height="18" rx="2"/>
                        <circle cx="8.5" cy="8.5" r="1.5"/>
                        <polyline points="21 15 16 10 5 21"/>
                    </svg>
                    画像情報
                </h3>
                <div class="info-list">
                    <div class="info-row">
                        <span>サイズ</span>
                        <span id="imgSize">-</span>
                    </div>
                    <div class="info-row">
                        <span>ズーム</span>
                        <span id="zoomLevel">100%</span>
                    </div>
                </div>
                <div class="panel-control" style="margin-top: 12px;">
                    <button class="btn btn-danger btn-block" id="resetBtn">透過をリセット</button>
                </div>
            </div>
        </aside>
    </div>

    <!-- ステータスバー -->
    <footer class="status-bar">
        <span id="statusMsg">画像を開いてください</span>
        <div class="zoom-controls">
            <button class="zoom-btn" id="zoomOutBtn">−</button>
            <span class="zoom-display" id="zoomDisplay">100%</span>
            <button class="zoom-btn" id="zoomInBtn">＋</button>
        </div>
    </footer>

    <!-- 隠しファイル入力 -->
    <input type="file" id="fileInput" accept="image/*" style="display:none;">

    <script src="js/app.js"></script>
</body>
</html>
