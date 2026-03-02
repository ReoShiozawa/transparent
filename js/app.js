/**
 * TransparentEditor - 背景透過エディタ
 * Photoshop風のウェブベース透過ツール
 */

'use strict';

// ============================================================
// State Management
// ============================================================
const state = {
    // Image data
    originalImage: null,       // 元画像 HTMLImageElement
    originalData: null,        // 元の ImageData (変更不可)
    currentData: null,         // 現在編集中の ImageData

    // Canvas
    mainCanvas: null,
    mainCtx: null,
    overlayCanvas: null,
    overlayCtx: null,

    // View
    zoom: 1,
    panX: 0,
    panY: 0,
    imgWidth: 0,
    imgHeight: 0,

    // Tool
    currentTool: 'wand',
    isPainting: false,
    lastX: 0,
    lastY: 0,

    // Wand settings
    tolerance: 30,
    feather: 0,
    contiguous: true,
    antiAlias: false,

    // Brush settings
    brushSize: 20,
    brushHardness: 80,
    brushOpacity: 100,

    // History
    history: [],
    historyIndex: -1,
    maxHistory: 30,

    // File info
    filename: '',
};

// ============================================================
// DOM References
// ============================================================
const dom = {
    canvasArea:    document.getElementById('canvasArea'),
    canvasContainer: document.getElementById('canvasContainer'),
    mainCanvas:    document.getElementById('mainCanvas'),
    overlayCanvas: document.getElementById('overlayCanvas'),
    dropZone:      document.getElementById('dropZone'),
    dropZoneBtn:   document.getElementById('dropZoneBtn'),
    fileInput:     document.getElementById('fileInput'),
    openBtn:       document.getElementById('openBtn'),
    downloadBtn:   document.getElementById('downloadBtn'),
    undoBtn:       document.getElementById('undoBtn'),
    redoBtn:       document.getElementById('redoBtn'),
    resetBtn:      document.getElementById('resetBtn'),
    filename:      document.getElementById('filename'),
    statusMsg:     document.getElementById('statusMsg'),

    // Tools
    toolWand:      document.getElementById('tool-wand'),
    toolEraser:    document.getElementById('tool-eraser'),
    toolRestore:   document.getElementById('tool-restore'),
    toolZoomIn:    document.getElementById('tool-zoom-in'),
    toolZoomOut:   document.getElementById('tool-zoom-out'),
    toolFit:       document.getElementById('tool-fit'),

    // Settings panels
    wandSettings:  document.getElementById('wandSettings'),
    brushSettings: document.getElementById('brushSettings'),

    // Sliders
    tolerance:     document.getElementById('tolerance'),
    toleranceVal:  document.getElementById('toleranceVal'),
    feather:       document.getElementById('feather'),
    featherVal:    document.getElementById('featherVal'),
    contiguous:    document.getElementById('contiguous'),
    antiAlias:     document.getElementById('antiAlias'),
    brushSize:     document.getElementById('brushSize'),
    brushSizeVal:  document.getElementById('brushSizeVal'),
    brushHardness: document.getElementById('brushHardness'),
    brushHardnessVal: document.getElementById('brushHardnessVal'),
    brushOpacity:  document.getElementById('brushOpacity'),
    brushOpacityVal: document.getElementById('brushOpacityVal'),

    // Info
    cursorX:       document.getElementById('cursorX'),
    cursorY:       document.getElementById('cursorY'),
    pixelR:        document.getElementById('pixelR'),
    pixelG:        document.getElementById('pixelG'),
    pixelB:        document.getElementById('pixelB'),
    pixelA:        document.getElementById('pixelA'),
    colorPreview:  document.getElementById('colorPreview'),
    hexValue:      document.getElementById('hexValue'),
    imgSize:       document.getElementById('imgSize'),
    zoomLevel:     document.getElementById('zoomLevel'),
    zoomDisplay:   document.getElementById('zoomDisplay'),
    zoomInBtn:     document.getElementById('zoomInBtn'),
    zoomOutBtn:    document.getElementById('zoomOutBtn'),
};

// ============================================================
// Initialization
// ============================================================
function init() {
    state.mainCanvas   = dom.mainCanvas;
    state.mainCtx      = dom.mainCanvas.getContext('2d', { willReadFrequently: true });
    state.overlayCanvas = dom.overlayCanvas;
    state.overlayCtx   = dom.overlayCanvas.getContext('2d');

    bindEvents();
    setTool('wand');
    setStatus('画像をドロップするか、「開く」ボタンをクリックしてください');
}

// ============================================================
// Event Binding
// ============================================================
function bindEvents() {
    // File open
    dom.openBtn.addEventListener('click', () => dom.fileInput.click());
    dom.dropZoneBtn.addEventListener('click', () => dom.fileInput.click());
    dom.fileInput.addEventListener('change', (e) => {
        if (e.target.files[0]) loadImageFile(e.target.files[0]);
        e.target.value = '';
    });

    // Drag & Drop
    dom.canvasArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        dom.dropZone.classList.add('drag-over');
    });
    dom.canvasArea.addEventListener('dragleave', () => {
        dom.dropZone.classList.remove('drag-over');
    });
    dom.canvasArea.addEventListener('drop', (e) => {
        e.preventDefault();
        dom.dropZone.classList.remove('drag-over');
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) loadImageFile(file);
    });

    // Tools
    dom.toolWand.addEventListener('click', () => setTool('wand'));
    dom.toolEraser.addEventListener('click', () => setTool('eraser'));
    dom.toolRestore.addEventListener('click', () => setTool('restore'));
    dom.toolZoomIn.addEventListener('click', () => zoomAt(0.5, 0.5, true, 1.5));
    dom.toolZoomOut.addEventListener('click', () => zoomAt(0.5, 0.5, true, 1/1.5));
    dom.toolFit.addEventListener('click', fitToView);

    // Canvas interactions
    dom.overlayCanvas.addEventListener('mousedown',  onCanvasMouseDown);
    dom.overlayCanvas.addEventListener('mousemove',  onCanvasMouseMove);
    dom.overlayCanvas.addEventListener('mouseup',    onCanvasMouseUp);
    dom.overlayCanvas.addEventListener('mouseleave', onCanvasMouseLeave);
    dom.overlayCanvas.addEventListener('wheel',      onCanvasWheel, { passive: false });

    // Buttons
    dom.downloadBtn.addEventListener('click', downloadPNG);
    dom.undoBtn.addEventListener('click', undo);
    dom.redoBtn.addEventListener('click', redo);
    dom.resetBtn.addEventListener('click', resetTransparency);
    dom.zoomInBtn.addEventListener('click', () => zoomAt(0.5, 0.5, true, 1.5));
    dom.zoomOutBtn.addEventListener('click', () => zoomAt(0.5, 0.5, true, 1/1.5));

    // Sliders
    dom.tolerance.addEventListener('input', () => {
        state.tolerance = parseInt(dom.tolerance.value);
        dom.toleranceVal.textContent = state.tolerance;
    });
    dom.feather.addEventListener('input', () => {
        state.feather = parseInt(dom.feather.value);
        dom.featherVal.textContent = state.feather;
    });
    dom.contiguous.addEventListener('change', () => state.contiguous = dom.contiguous.checked);
    dom.antiAlias.addEventListener('change', () => state.antiAlias = dom.antiAlias.checked);
    dom.brushSize.addEventListener('input', () => {
        state.brushSize = parseInt(dom.brushSize.value);
        dom.brushSizeVal.textContent = state.brushSize;
    });
    dom.brushHardness.addEventListener('input', () => {
        state.brushHardness = parseInt(dom.brushHardness.value);
        dom.brushHardnessVal.textContent = state.brushHardness;
    });
    dom.brushOpacity.addEventListener('input', () => {
        state.brushOpacity = parseInt(dom.brushOpacity.value);
        dom.brushOpacityVal.textContent = state.brushOpacity;
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', onKeyDown);
}

function onKeyDown(e) {
    if (e.target.tagName === 'INPUT') return;
    const key = e.key.toLowerCase();

    if ((e.ctrlKey || e.metaKey) && key === 'z') { e.preventDefault(); undo(); return; }
    if ((e.ctrlKey || e.metaKey) && (key === 'y' || (e.shiftKey && key === 'z'))) { e.preventDefault(); redo(); return; }
    if ((e.ctrlKey || e.metaKey) && key === 's') { e.preventDefault(); downloadPNG(); return; }

    switch(key) {
        case 'w': setTool('wand'); break;
        case 'e': setTool('eraser'); break;
        case 'r': setTool('restore'); break;
        case 'f': fitToView(); break;
        case '+': case '=': zoomAt(0.5, 0.5, true, 1.5); break;
        case '-': zoomAt(0.5, 0.5, true, 1/1.5); break;
        case '0': zoomTo(1); break;
    }
}

// ============================================================
// Image Loading
// ============================================================
function loadImageFile(file) {
    if (!file.type.startsWith('image/')) {
        setStatus('対応していないファイル形式です');
        return;
    }

    setStatus('画像を読み込み中...');
    const reader = new FileReader();
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            initializeImage(img, file.name);
        };
        img.onerror = () => setStatus('画像の読み込みに失敗しました');
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function initializeImage(img, filename) {
    state.originalImage = img;
    state.imgWidth = img.width;
    state.imgHeight = img.height;
    state.filename = filename;

    // キャンバスサイズを設定
    state.mainCanvas.width  = img.width;
    state.mainCanvas.height = img.height;
    state.overlayCanvas.width  = img.width;
    state.overlayCanvas.height = img.height;

    // 表示サイズは CSS transform で制御
    state.mainCanvas.style.width  = img.width + 'px';
    state.mainCanvas.style.height = img.height + 'px';
    state.overlayCanvas.style.width  = img.width + 'px';
    state.overlayCanvas.style.height = img.height + 'px';

    // 元の画像を描画
    state.mainCtx.clearRect(0, 0, img.width, img.height);
    state.mainCtx.drawImage(img, 0, 0);

    // ImageData を保存
    state.originalData = state.mainCtx.getImageData(0, 0, img.width, img.height);
    state.currentData  = state.mainCtx.getImageData(0, 0, img.width, img.height);

    // ビューを初期化
    fitToView();

    // UI を更新
    dom.dropZone.style.display = 'none';
    dom.canvasContainer.style.display = 'block';
    dom.downloadBtn.disabled = false;
    dom.filename.textContent = filename;
    dom.imgSize.textContent = `${img.width} × ${img.height}`;

    // 履歴をリセット
    state.history = [];
    state.historyIndex = -1;
    pushHistory();
    updateHistoryButtons();

    setStatus(`${filename} を読み込みました (${img.width}×${img.height})`);
}

// ============================================================
// Tool Management
// ============================================================
function setTool(tool) {
    state.currentTool = tool;

    // ツールボタンのアクティブ状態
    document.querySelectorAll('.tool-btn').forEach(btn => btn.classList.remove('active'));
    const activeBtn = document.getElementById(`tool-${tool}`);
    if (activeBtn) activeBtn.classList.add('active');

    // パネル切り替え
    dom.wandSettings.style.display  = (tool === 'wand')    ? 'block' : 'none';
    dom.brushSettings.style.display = (tool === 'eraser' || tool === 'restore') ? 'block' : 'none';

    // カーソル設定
    let cursor = 'crosshair';
    if (tool === 'zoom-in')  cursor = 'zoom-in';
    if (tool === 'zoom-out') cursor = 'zoom-out';
    dom.overlayCanvas.style.cursor = cursor;
}

// ============================================================
// Canvas Mouse Events
// ============================================================
function onCanvasMouseDown(e) {
    if (!state.currentData) return;

    const pos = getImagePos(e);
    if (pos.x < 0 || pos.x >= state.imgWidth || pos.y < 0 || pos.y >= state.imgHeight) return;

    if (state.currentTool === 'wand') {
        pushHistory();
        applyMagicWand(Math.floor(pos.x), Math.floor(pos.y));
        renderCanvas();
        updateHistoryButtons();
        setStatus(`自動選択: (${Math.floor(pos.x)}, ${Math.floor(pos.y)}) 許容値=${state.tolerance}`);
    } else if (state.currentTool === 'eraser' || state.currentTool === 'restore') {
        state.isPainting = true;
        state.lastX = pos.x;
        state.lastY = pos.y;
        pushHistory();
        applyBrush(pos.x, pos.y);
        renderCanvas();
    }
}

function onCanvasMouseMove(e) {
    if (!state.currentData) return;

    const pos = getImagePos(e);

    // カーソル情報を更新
    updatePixelInfo(pos);

    if (!state.isPainting) return;
    if (state.currentTool !== 'eraser' && state.currentTool !== 'restore') return;

    // 補間描画
    const dx = pos.x - state.lastX;
    const dy = pos.y - state.lastY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const step = Math.max(1, state.brushSize * 0.2);
    const steps = Math.ceil(dist / step);

    for (let i = 1; i <= steps; i++) {
        const ix = state.lastX + (dx * i) / steps;
        const iy = state.lastY + (dy * i) / steps;
        applyBrush(ix, iy);
    }

    state.lastX = pos.x;
    state.lastY = pos.y;
    renderCanvas();
}

function onCanvasMouseUp(e) {
    if (state.isPainting) {
        state.isPainting = false;
        updateHistoryButtons();
    }
}

function onCanvasMouseLeave(e) {
    if (state.isPainting) {
        state.isPainting = false;
        updateHistoryButtons();
    }
    // カーソル情報をリセット
    dom.cursorX.textContent = '-';
    dom.cursorY.textContent = '-';
    dom.pixelR.textContent  = '-';
    dom.pixelG.textContent  = '-';
    dom.pixelB.textContent  = '-';
    dom.pixelA.textContent  = '-';
    dom.colorPreview.style.backgroundColor = 'transparent';
    dom.hexValue.textContent = '#------';
}

function onCanvasWheel(e) {
    e.preventDefault();
    const rect = dom.overlayCanvas.getBoundingClientRect();
    const cx = (e.clientX - rect.left) / rect.width;
    const cy = (e.clientY - rect.top)  / rect.height;
    const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    zoomAt(cx, cy, true, factor);
}

// ============================================================
// Coordinate Conversion
// ============================================================
function getImagePos(e) {
    const rect = dom.overlayCanvas.getBoundingClientRect();
    const scaleX = state.imgWidth  / rect.width;
    const scaleY = state.imgHeight / rect.height;
    return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top)  * scaleY
    };
}

// ============================================================
// Pixel Info
// ============================================================
function updatePixelInfo(pos) {
    const ix = Math.floor(pos.x);
    const iy = Math.floor(pos.y);

    dom.cursorX.textContent = ix;
    dom.cursorY.textContent = iy;

    if (!state.currentData || ix < 0 || ix >= state.imgWidth || iy < 0 || iy >= state.imgHeight) return;

    const idx = (iy * state.imgWidth + ix) * 4;
    const d = state.currentData.data;
    const r = d[idx], g = d[idx+1], b = d[idx+2], a = d[idx+3];

    dom.pixelR.textContent = r;
    dom.pixelG.textContent = g;
    dom.pixelB.textContent = b;
    dom.pixelA.textContent = a;

    const hex = `#${r.toString(16).padStart(2,'0')}${g.toString(16).padStart(2,'0')}${b.toString(16).padStart(2,'0')}`;
    dom.hexValue.textContent = hex.toUpperCase();
    dom.colorPreview.style.backgroundColor = `rgba(${r},${g},${b},${a/255})`;
}

// ============================================================
// Magic Wand (Flood Fill)
// ============================================================
function applyMagicWand(startX, startY) {
    const data   = state.currentData.data;
    const width  = state.imgWidth;
    const height = state.imgHeight;
    const tol    = state.tolerance;
    const contiguous = state.contiguous;

    const idx0 = (startY * width + startX) * 4;
    const sr = data[idx0], sg = data[idx0+1], sb = data[idx0+2], sa = data[idx0+3];

    // 既に透明なら何もしない
    if (sa === 0) return;

    function colorDistance(idx) {
        const dr = data[idx]   - sr;
        const dg = data[idx+1] - sg;
        const db = data[idx+2] - sb;
        const da = data[idx+3] - sa;
        return Math.sqrt(dr*dr + dg*dg + db*db + da*da);
    }

    const matched = new Uint8Array(width * height);

    if (contiguous) {
        // 隣接フラッドフィル (スキャンライン法 - 高速)
        const stack = [[startX, startY]];
        while (stack.length > 0) {
            const [x, y] = stack.pop();
            if (x < 0 || x >= width || y < 0 || y >= height) continue;

            const pi = y * width + x;
            if (matched[pi]) continue;

            const idx = pi * 4;
            if (data[idx+3] === 0) { matched[pi] = 1; continue; } // 透明は通過
            if (colorDistance(idx) > tol) continue;

            matched[pi] = 1;
            stack.push([x+1, y], [x-1, y], [x, y+1], [x, y-1]);
        }
    } else {
        // 非隣接: 全ピクセルに対して色チェック
        const total = width * height;
        for (let i = 0; i < total; i++) {
            const idx = i * 4;
            if (data[idx+3] > 0 && colorDistance(idx) <= tol) {
                matched[i] = 1;
            }
        }
    }

    // アンチエイリアス処理（エッジに半透明を適用）
    if (state.antiAlias) {
        applyAntiAlias(matched, width, height, data);
    }

    // フェザー処理
    let finalMask = matched;
    if (state.feather > 0) {
        finalMask = applyFeather(matched, width, height, state.feather);
    }

    // マスクを適用（透明化）
    for (let i = 0; i < width * height; i++) {
        if (finalMask[i]) {
            const idx = i * 4;
            if (state.feather > 0) {
                data[idx+3] = Math.max(0, data[idx+3] - Math.round(finalMask[i] * 255));
            } else {
                data[idx+3] = 0;
            }
        }
    }
}

function applyAntiAlias(matched, width, height, data) {
    // エッジピクセルを検出して半透明に
    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            const pi = y * width + x;
            if (!matched[pi]) continue;

            let edgeCount = 0;
            if (!matched[pi - 1])       edgeCount++;
            if (!matched[pi + 1])       edgeCount++;
            if (!matched[pi - width])   edgeCount++;
            if (!matched[pi + width])   edgeCount++;

            if (edgeCount > 0) {
                const idx = pi * 4;
                data[idx+3] = Math.round(data[idx+3] * (edgeCount / 8));
            }
        }
    }
}

function applyFeather(matched, width, height, radius) {
    // ガウシアンぼかしで距離マップを生成
    const result = new Float32Array(width * height);

    // SDF (符号付き距離場) の簡易版: ボックスブラー
    for (let i = 0; i < width * height; i++) {
        result[i] = matched[i] ? 1.0 : 0.0;
    }

    // 複数回ボックスブラーでガウシアン近似
    for (let pass = 0; pass < 3; pass++) {
        boxBlur(result, width, height, radius);
    }

    return result;
}

function boxBlur(data, width, height, radius) {
    const temp = new Float32Array(data.length);
    const r = Math.ceil(radius);

    // 水平
    for (let y = 0; y < height; y++) {
        let sum = 0;
        const count = 2 * r + 1;
        for (let x = -r; x <= r; x++) {
            const xi = Math.max(0, Math.min(width-1, x));
            sum += data[y * width + xi];
        }
        for (let x = 0; x < width; x++) {
            temp[y * width + x] = sum / count;
            const xNext = Math.min(width-1, x + r + 1);
            const xPrev = Math.max(0, x - r);
            sum += data[y * width + xNext] - data[y * width + xPrev];
        }
    }

    // 垂直
    for (let x = 0; x < width; x++) {
        let sum = 0;
        const count = 2 * r + 1;
        for (let y = -r; y <= r; y++) {
            const yi = Math.max(0, Math.min(height-1, y));
            sum += temp[yi * width + x];
        }
        for (let y = 0; y < height; y++) {
            data[y * width + x] = sum / count;
            const yNext = Math.min(height-1, y + r + 1);
            const yPrev = Math.max(0, y - r);
            sum += temp[yNext * width + x] - temp[yPrev * width + x];
        }
    }
}

// ============================================================
// Brush (Eraser / Restore)
// ============================================================
function applyBrush(cx, cy) {
    const isEraser  = state.currentTool === 'eraser';
    const isRestore = state.currentTool === 'restore';
    if (!isEraser && !isRestore) return;

    const data     = state.currentData.data;
    const origData = state.originalData.data;
    const radius   = state.brushSize / 2;
    const hardness = state.brushHardness / 100;
    const opacity  = state.brushOpacity / 100;
    const width    = state.imgWidth;
    const height   = state.imgHeight;

    const x0 = Math.max(0, Math.floor(cx - radius));
    const y0 = Math.max(0, Math.floor(cy - radius));
    const x1 = Math.min(width  - 1, Math.ceil(cx + radius));
    const y1 = Math.min(height - 1, Math.ceil(cy + radius));

    for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
            const dx = x - cx;
            const dy = y - cy;
            const dist = Math.sqrt(dx*dx + dy*dy);
            if (dist > radius) continue;

            // ブラシの硬さに基づく不透明度計算
            let alpha;
            const edge = radius * (1 - hardness);
            if (edge <= 0 || dist <= radius - edge) {
                alpha = 1.0;
            } else {
                alpha = (radius - dist) / edge;
            }
            alpha *= opacity;

            const idx = (y * width + x) * 4;

            if (isEraser) {
                // 消しゴム: アルファ値を下げる
                data[idx+3] = Math.round(Math.max(0, data[idx+3] - alpha * 255));
            } else {
                // 復元: 元画像のアルファ値に近づける
                const origA = origData[idx+3];
                data[idx]   = origData[idx];
                data[idx+1] = origData[idx+1];
                data[idx+2] = origData[idx+2];
                data[idx+3] = Math.round(Math.min(origA, data[idx+3] + alpha * 255));
            }
        }
    }
}

// ============================================================
// Canvas Rendering
// ============================================================
function renderCanvas() {
    if (!state.currentData) return;
    state.mainCtx.putImageData(state.currentData, 0, 0);
}

// ============================================================
// Zoom & Pan
// ============================================================
function fitToView() {
    if (!state.originalImage) return;

    const area = dom.canvasArea.getBoundingClientRect();
    const padding = 40;
    const availW = area.width  - padding * 2;
    const availH = area.height - padding * 2;

    const scaleW = availW / state.imgWidth;
    const scaleH = availH / state.imgHeight;
    const newZoom = Math.min(scaleW, scaleH, 4);

    state.zoom = newZoom;
    updateTransform();
    setStatus(`全体表示: ${Math.round(newZoom * 100)}%`);
}

function zoomTo(zoom) {
    state.zoom = Math.min(Math.max(zoom, 0.05), 32);
    updateTransform();
}

function zoomAt(cx, cy, relative, factor) {
    const newZoom = Math.min(Math.max(state.zoom * factor, 0.05), 32);
    state.zoom = newZoom;
    updateTransform();
}

function updateTransform() {
    const zoom = state.zoom;
    const w = state.imgWidth  * zoom;
    const h = state.imgHeight * zoom;

    dom.canvasContainer.style.transform = `scale(${zoom})`;
    dom.canvasContainer.style.transformOrigin = 'top left';

    // センタリング
    const area = dom.canvasArea.getBoundingClientRect();
    const left = Math.max(0, (area.width  - w) / 2);
    const top  = Math.max(0, (area.height - h) / 2);
    dom.canvasContainer.style.position = 'absolute';
    dom.canvasContainer.style.left = left + 'px';
    dom.canvasContainer.style.top  = top  + 'px';

    const pct = `${Math.round(zoom * 100)}%`;
    dom.zoomLevel.textContent  = pct;
    dom.zoomDisplay.textContent = pct;
}

// ============================================================
// History (Undo/Redo)
// ============================================================
function pushHistory() {
    if (!state.currentData) return;

    // 現在位置より後の履歴を削除
    if (state.historyIndex < state.history.length - 1) {
        state.history = state.history.slice(0, state.historyIndex + 1);
    }

    // 最大履歴数を超えたら古いものを削除
    if (state.history.length >= state.maxHistory) {
        state.history.shift();
        state.historyIndex--;
    }

    // 現在の状態をコピー
    const snapshot = new Uint8ClampedArray(state.currentData.data);
    state.history.push(snapshot);
    state.historyIndex = state.history.length - 1;

    updateHistoryButtons();
}

function undo() {
    if (state.historyIndex <= 0) return;
    state.historyIndex--;
    restoreFromHistory();
}

function redo() {
    if (state.historyIndex >= state.history.length - 1) return;
    state.historyIndex++;
    restoreFromHistory();
}

function restoreFromHistory() {
    if (!state.currentData) return;
    const snapshot = state.history[state.historyIndex];
    state.currentData.data.set(snapshot);
    renderCanvas();
    updateHistoryButtons();
    setStatus(`履歴: ${state.historyIndex + 1} / ${state.history.length}`);
}

function updateHistoryButtons() {
    dom.undoBtn.disabled = state.historyIndex <= 0;
    dom.redoBtn.disabled = state.historyIndex >= state.history.length - 1;
}

// ============================================================
// Reset
// ============================================================
function resetTransparency() {
    if (!state.originalData) return;
    pushHistory();
    state.currentData = new ImageData(
        new Uint8ClampedArray(state.originalData.data),
        state.imgWidth,
        state.imgHeight
    );
    renderCanvas();
    updateHistoryButtons();
    setStatus('透過をリセットしました');
}

// ============================================================
// Download
// ============================================================
function downloadPNG() {
    if (!state.currentData) return;

    // 一時キャンバスに書き出し
    const tmpCanvas = document.createElement('canvas');
    tmpCanvas.width  = state.imgWidth;
    tmpCanvas.height = state.imgHeight;
    const tmpCtx = tmpCanvas.getContext('2d');
    tmpCtx.putImageData(state.currentData, 0, 0);

    // ダウンロード
    const link = document.createElement('a');
    const baseName = state.filename.replace(/\.[^.]+$/, '');
    link.download = `${baseName}_transparent.png`;
    link.href = tmpCanvas.toDataURL('image/png');
    link.click();

    setStatus(`${link.download} をダウンロードしました`);
}

// ============================================================
// Status
// ============================================================
function setStatus(msg) {
    dom.statusMsg.textContent = msg;
}

// ============================================================
// Start
// ============================================================
document.addEventListener('DOMContentLoaded', init);
