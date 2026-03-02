<?php
/**
 * TransparentEditor - PHP バックエンド
 * サーバーサイドの画像処理 (PHP GD ライブラリ使用)
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// OPTIONSリクエスト対応
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// GDライブラリが利用可能か確認
if (!extension_loaded('gd')) {
    jsonError('PHP GD ライブラリが利用できません');
}

// リクエストのルーティング
$action = $_GET['action'] ?? $_POST['action'] ?? '';

switch ($action) {
    case 'upload':
        handleUpload();
        break;
    case 'process':
        handleProcess();
        break;
    case 'info':
        handleInfo();
        break;
    default:
        jsonError('不明なアクション: ' . htmlspecialchars($action));
}

// ============================================================
// ファイルアップロード処理
// ============================================================
function handleUpload() {
    if (!isset($_FILES['image'])) {
        jsonError('ファイルがアップロードされていません');
    }

    $file = $_FILES['image'];

    // エラーチェック
    if ($file['error'] !== UPLOAD_ERR_OK) {
        $errors = [
            UPLOAD_ERR_INI_SIZE   => 'ファイルサイズが php.ini の制限を超えています',
            UPLOAD_ERR_FORM_SIZE  => 'ファイルサイズがフォームの制限を超えています',
            UPLOAD_ERR_PARTIAL    => 'ファイルが部分的にしかアップロードされませんでした',
            UPLOAD_ERR_NO_FILE    => 'ファイルがアップロードされていません',
            UPLOAD_ERR_NO_TMP_DIR => '一時フォルダが見つかりません',
            UPLOAD_ERR_CANT_WRITE => 'ファイルの書き込みに失敗しました',
            UPLOAD_ERR_EXTENSION  => 'PHPの拡張モジュールによりアップロードが中断されました',
        ];
        jsonError($errors[$file['error']] ?? 'アップロードエラー');
    }

    // MIMEタイプチェック
    $allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/bmp'];
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mimeType = finfo_file($finfo, $file['tmp_name']);
    finfo_close($finfo);

    if (!in_array($mimeType, $allowedTypes)) {
        jsonError('対応していないファイル形式です: ' . $mimeType);
    }

    // ファイルサイズ制限 (50MB)
    $maxSize = 50 * 1024 * 1024;
    if ($file['size'] > $maxSize) {
        jsonError('ファイルサイズが大きすぎます（最大50MB）');
    }

    // 画像情報取得
    $imageInfo = getimagesize($file['tmp_name']);
    if ($imageInfo === false) {
        jsonError('有効な画像ファイルではありません');
    }

    jsonSuccess([
        'filename'  => htmlspecialchars($file['name']),
        'size'      => $file['size'],
        'mime'      => $mimeType,
        'width'     => $imageInfo[0],
        'height'    => $imageInfo[1],
        'temp_path' => storeTempFile($file['tmp_name'], $mimeType),
    ]);
}

// ============================================================
// サーバーサイド処理（色ベース透過）
// ============================================================
function handleProcess() {
    $input = json_decode(file_get_contents('php://input'), true);

    if (!$input) {
        jsonError('無効なリクエストデータです');
    }

    $tempPath = $input['temp_path'] ?? '';
    $action   = $input['process_action'] ?? 'make_transparent';
    $r        = intval($input['r'] ?? 255);
    $g        = intval($input['g'] ?? 255);
    $b        = intval($input['b'] ?? 255);
    $tolerance = intval($input['tolerance'] ?? 30);

    // ファイルパスの安全チェック
    $tempDir = sys_get_temp_dir() . '/transparent_editor/';
    $realPath = realpath($tempPath);
    if (!$realPath || strpos($realPath, realpath($tempDir)) !== 0) {
        jsonError('無効なファイルパスです');
    }

    if (!file_exists($realPath)) {
        jsonError('一時ファイルが見つかりません');
    }

    // 画像を読み込む
    $imageInfo = getimagesize($realPath);
    $image = loadImage($realPath, $imageInfo[2]);

    if (!$image) {
        jsonError('画像の読み込みに失敗しました');
    }

    switch ($action) {
        case 'make_transparent':
            $image = makeColorTransparent($image, $r, $g, $b, $tolerance);
            break;
        case 'flood_fill':
            $x = intval($input['x'] ?? 0);
            $y = intval($input['y'] ?? 0);
            $image = floodFillTransparent($image, $x, $y, $tolerance);
            break;
    }

    // PNG として出力
    $outputPath = $tempDir . 'output_' . uniqid() . '.png';
    imagepng($image, $outputPath, 9);
    imagedestroy($image);

    // Base64でレスポンス
    $data = base64_encode(file_get_contents($outputPath));
    unlink($outputPath);

    jsonSuccess([
        'image_data' => 'data:image/png;base64,' . $data,
    ]);
}

// ============================================================
// サーバー情報
// ============================================================
function handleInfo() {
    jsonSuccess([
        'gd_version'    => gd_info(),
        'php_version'   => PHP_VERSION,
        'max_upload'    => ini_get('upload_max_filesize'),
        'max_post'      => ini_get('post_max_size'),
        'memory_limit'  => ini_get('memory_limit'),
    ]);
}

// ============================================================
// GD 画像処理ユーティリティ
// ============================================================
function loadImage($path, $type) {
    switch ($type) {
        case IMAGETYPE_JPEG: return imagecreatefromjpeg($path);
        case IMAGETYPE_PNG:  return imagecreatefrompng($path);
        case IMAGETYPE_GIF:  return imagecreatefromgif($path);
        case IMAGETYPE_WEBP: return imagecreatefromwebp($path);
        case IMAGETYPE_BMP:  return imagecreatefrombmp($path);
        default: return false;
    }
}

/**
 * 指定した色に近いピクセルを透明にする
 */
function makeColorTransparent($image, $tr, $tg, $tb, $tolerance) {
    $width  = imagesx($image);
    $height = imagesy($image);

    // TrueColorに変換（Alpha対応）
    $newImage = imagecreatetruecolor($width, $height);
    imagealphablending($newImage, false);
    imagesavealpha($newImage, true);

    $transparent = imagecolorallocatealpha($newImage, 0, 0, 0, 127);
    imagefill($newImage, 0, 0, $transparent);

    // 元画像にアルファブレンディングを無効化してコピー
    imagealphablending($image, false);

    for ($y = 0; $y < $height; $y++) {
        for ($x = 0; $x < $width; $x++) {
            $color = imagecolorat($image, $x, $y);
            $r = ($color >> 16) & 0xFF;
            $g = ($color >> 8)  & 0xFF;
            $b =  $color        & 0xFF;

            $dist = sqrt(pow($r - $tr, 2) + pow($g - $tg, 2) + pow($b - $tb, 2));

            if ($dist <= $tolerance) {
                $pixel = imagecolorallocatealpha($newImage, $r, $g, $b, 127);
            } else {
                $pixel = imagecolorallocatealpha($newImage, $r, $g, $b, ($color >> 24) & 0x7F);
            }

            imagesetpixel($newImage, $x, $y, $pixel);
        }
    }

    imagedestroy($image);
    return $newImage;
}

/**
 * フラッドフィルで指定範囲を透明にする
 */
function floodFillTransparent($image, $startX, $startY, $tolerance) {
    $width  = imagesx($image);
    $height = imagesy($image);

    $newImage = imagecreatetruecolor($width, $height);
    imagealphablending($newImage, false);
    imagesavealpha($newImage, true);
    imagecopy($newImage, $image, 0, 0, 0, 0, $width, $height);

    $startColor = imagecolorat($image, $startX, $startY);
    $sr = ($startColor >> 16) & 0xFF;
    $sg = ($startColor >> 8)  & 0xFF;
    $sb =  $startColor        & 0xFF;

    $transparent = imagecolorallocatealpha($newImage, 0, 0, 0, 127);
    $visited = array_fill(0, $height, array_fill(0, $width, false));

    $stack = [[$startX, $startY]];

    while (!empty($stack)) {
        [$x, $y] = array_pop($stack);

        if ($x < 0 || $x >= $width || $y < 0 || $y >= $height) continue;
        if ($visited[$y][$x]) continue;
        $visited[$y][$x] = true;

        $color = imagecolorat($image, $x, $y);
        $r = ($color >> 16) & 0xFF;
        $g = ($color >> 8)  & 0xFF;
        $b =  $color        & 0xFF;

        $dist = sqrt(pow($r - $sr, 2) + pow($g - $sg, 2) + pow($b - $sb, 2));
        if ($dist > $tolerance) continue;

        imagesetpixel($newImage, $x, $y, $transparent);

        $stack[] = [$x + 1, $y];
        $stack[] = [$x - 1, $y];
        $stack[] = [$x, $y + 1];
        $stack[] = [$x, $y - 1];
    }

    imagedestroy($image);
    return $newImage;
}

// ============================================================
// 一時ファイル管理
// ============================================================
function storeTempFile($tmpPath, $mimeType) {
    $dir = sys_get_temp_dir() . '/transparent_editor/';
    if (!is_dir($dir)) {
        mkdir($dir, 0700, true);
    }

    // 古いファイルを削除 (1時間以上前)
    foreach (glob($dir . '*') as $f) {
        if (filemtime($f) < time() - 3600) {
            @unlink($f);
        }
    }

    $extMap = [
        'image/jpeg' => 'jpg',
        'image/png'  => 'png',
        'image/gif'  => 'gif',
        'image/webp' => 'webp',
        'image/bmp'  => 'bmp',
    ];
    $ext = $extMap[$mimeType] ?? 'img';

    $dest = $dir . uniqid('img_') . '.' . $ext;
    move_uploaded_file($tmpPath, $dest);
    return $dest;
}

// ============================================================
// レスポンスヘルパー
// ============================================================
function jsonSuccess($data) {
    echo json_encode(['success' => true, 'data' => $data], JSON_UNESCAPED_UNICODE);
    exit;
}

function jsonError($message) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}
