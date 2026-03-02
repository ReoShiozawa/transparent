# TransparentEditor

A Photoshop-style browser-based background removal tool.  
Built with PHP + JavaScript + HTML + CSS — deploy to any server and it's ready to go instantly.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![PHP](https://img.shields.io/badge/PHP-7.4%2B-777BB4.svg)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2020-F7DF1E.svg)

**日本語版 README は [こちら](README.md)**

---

## Features

- **Magic Wand (Auto Select)** — Flood-fill transparency based on clicked color
- **Eraser** — Manually erase pixels with a brush
- **Restore Brush** — Paint back erased areas from the original image
- **Tolerance Control** — Set color matching range from 1 to 150
- **Feathering** — Blur edges for a natural finish
- **Anti-Aliasing** — Smooth edge rendering
- **Zoom / Pan** — Scroll wheel to zoom, with fit-to-view support
- **History** — Up to 30 steps of Undo / Redo
- **PNG Export** — Download result as a transparent PNG
- **Drag & Drop** — Drop an image file directly onto the canvas

---

## Live Demo

https://soft.takinoko.net/softapp/touka/

---

## Screenshot

```
┌─────────────────────────────────────────────────────────┐
│ TransparentEditor          [filename]   [Open] [Save PNG]│
├──────┬──────────────────────────────────────┬───────────┤
│      │                                      │ Wand      │
│ Wand │   ████████████████████████████████   │ Settings  │
│      │   ██  Transparent area (checker) ██  │ Tolerance │
│Eraser│   ████████████████████████████████   │ Feather   │
│Restore                                      │ ───────── │
│ ──── │                                      │ Cursor    │
│ Zoom+│                                      │ Info      │
│ Zoom-│                                      │           │
│  Fit │                                      │ Image Info│
└──────┴──────────────────────────────────────┴───────────┘
│ Ready                                  [−] 100% [＋]    │
└─────────────────────────────────────────────────────────┘
```

---

## Requirements

| Item | Requirement |
|------|-------------|
| PHP  | 7.4 or higher (GD extension required) |
| Web Server | Apache 2.4+ / Nginx / PHP built-in server |
| Browser | Chrome 90+ / Firefox 88+ / Safari 14+ / Edge 90+ |

Verify that the GD extension is enabled:

```bash
php -r "echo extension_loaded('gd') ? 'GD: OK' : 'GD: NOT installed';"
```

---

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/your-username/transparent-editor.git
cd transparent-editor
```

### 2. Start the server

#### PHP built-in server (development)

```bash
php -S localhost:8080
```

Open `http://localhost:8080` in your browser.

#### Apache / Nginx

Place the files in your document root.  
The `.htaccess` automatically sets the upload limit to 50 MB.

#### MAMP / XAMPP

Place the files in `htdocs/transparent-editor/` and access  
`http://localhost/transparent-editor/`.

---

## Supported Image Formats

| Format | Import | Export |
|--------|--------|--------|
| PNG    | ✅ | ✅ |
| JPEG   | ✅ | Converted to PNG |
| GIF    | ✅ | Converted to PNG |
| WebP   | ✅ | Converted to PNG |
| BMP    | ✅ | Converted to PNG |

---

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `W` | Magic Wand tool |
| `E` | Eraser tool |
| `R` | Restore Brush tool |
| `F` | Fit to view |
| `+` / `=` | Zoom in |
| `-` | Zoom out |
| `0` | 100% zoom |
| `Ctrl+Z` / `⌘Z` | Undo |
| `Ctrl+Y` / `⌘⇧Z` | Redo |
| `Ctrl+S` / `⌘S` | Save as PNG |

---

## File Structure

```
transparent-editor/
├── index.php        ← Main page (HTML entry point)
├── api.php          ← PHP backend (uses GD library)
├── .htaccess        ← Apache configuration
├── css/
│   └── style.css    ← Photoshop-style dark theme
├── js/
│   └── app.js       ← Client-side logic
├── README.md        ← Japanese README
├── README.en.md     ← This file
└── LICENSE
```

---

## API Endpoints

A REST API is available for server-side processing.

| Endpoint | Method | Description |
|---|---|---|
| `api.php?action=upload` | POST | Upload an image |
| `api.php?action=process` | POST | Server-side transparency processing |
| `api.php?action=info` | GET | Server environment info |

---

## License

[MIT](LICENSE) © 2026 ReoShiozawa

---

## Contributing

Issues and Pull Requests are welcome!

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request
