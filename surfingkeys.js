// 0 quality of life
settings.scrollFallback = true;
settings.hintAlign = "left"; // options: "left", "center", "right"
settings.repeatThreshold = 999; // или любое другое большое число
api.Hints.setCharacters('sadjklewcmpgh');
// settings.clickableSelector = '[role="button"], [role="link"], [tabindex]:not([tabindex="-1"]), [class*="Card"], [class*="Item"], [class*="Button"]';
api.mapkey(';F', 'Подсветить вообще все кликабельное (как в Vimium C)', function() {
    const elements = Array.from(document.querySelectorAll('*')).filter(el => {
        const style = window.getComputedStyle(el);
        return style.cursor === 'pointer' && el.offsetWidth > 0 && el.offsetHeight > 0;
    });
    api.Hints.create(elements, api.Hints.dispatchMouseClick);
});
api.mapkey('<Alt-F>', 'Подсветить всё кликабельное и открыть в новой вкладке', function() {
    const elements = Array.from(document.querySelectorAll('*')).filter(el => {
        const style = window.getComputedStyle(el);
        return style.cursor === 'pointer' && el.offsetWidth > 0 && el.offsetHeight > 0;
    });
    api.Hints.create(elements, api.Hints.dispatchMouseClick, {
        tabbed: true,
        active: true // поставьте false, если нужно открывать в фоновой вкладке без перехода
    });
});

// --- 1. Копирование (как в Vimium C) ---
api.mapkey('ym', '#8Pick and download video or gif/image', function() {
    api.Hints.create('video, img, a[href$=".gif"], a[href$=".mp4"], a[href$=".webm"]', async function(el) {
        let mediaUrl = el.tagName === 'A' ? el.href : (el.currentSrc || el.src);

        if (!mediaUrl) {
            const innerMedia = el.querySelector('video, img');
            if (innerMedia) mediaUrl = innerMedia.currentSrc || innerMedia.src;
        }

        if (!mediaUrl || mediaUrl.startsWith('blob:') || mediaUrl.startsWith('data:')) {
            api.Front.showBanner('Невозможно скачать этот элемент напрямую');
            return;
        }

        api.Front.showBanner('Загрузка файла в фоне...');

        try {
            const response = await fetch(mediaUrl);
            const blob = await response.blob();
            
            let filename = '';
            const disposition = response.headers.get('Content-Disposition');
            if (disposition && disposition.includes('filename=')) {
                const match = disposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
                if (match && match[1]) {
                    filename = decodeURIComponent(match[1].replace(/['"]/g, ''));
                }
            }

            if (!filename) {
                const urlPath = new URL(mediaUrl).pathname;
                const rawName = urlPath.substring(urlPath.lastIndexOf('/') + 1);
                filename = rawName ? decodeURIComponent(rawName) : '';
            }

            if (!filename || !filename.includes('.')) {
                const ext = blob.type.split('/')[1] || (el.tagName === 'VIDEO' ? 'mp4' : 'gif');
                filename = (filename || 'media') + '.' + ext.replace('jpeg', 'jpg');
            }

            const blobUrl = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = blobUrl;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            
            setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
            api.Front.showBanner('Готово: ' + filename);
        } catch (err) {
            api.Front.showBanner('Ошибка CORS, открываю в новой вкладке...');
            window.open(mediaUrl, '_blank');
        }
    });
});

api.mapkey('yi', 'Копировать картинку в максимальном качестве', function() {
    api.Hints.create("img", function(element) {
        let bestUrl = element.currentSrc || element.src;
        if (element.srcset) {
            const sources = element.srcset.split(',').map(s => {
                const parts = s.trim().split(/\s+/);
                const url = parts[0];
                const size = parts[1] ? parseInt(parts[1]) : 0;
                return { url, size };
            });
            sources.sort((a, b) => b.size - a.size);
            if (sources[0] && sources[0].url) bestUrl = sources[0].url;
        }

        const parentLink = element.closest('a');
        if (parentLink && /\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i.test(parentLink.href)) {
            bestUrl = parentLink.href;
        }

        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = function() {
            const canvas = document.createElement("canvas");
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            canvas.getContext("2d").drawImage(img, 0, 0);
            canvas.toBlob(function(blob) {
                navigator.clipboard.write([new ClipboardItem({ "image/png": blob })])
                    .then(() => api.Front.showBanner(`Скопировано (${img.naturalWidth}×${img.naturalHeight})!`))
                    .catch(err => api.Front.showBanner("Ошибка буфера: " + err));
            }, "image/png");
        };
        img.onerror = function() {
            api.Clipboard.write(bestUrl);
            api.Front.showBanner("Сайт запретил прямое копирование, скопирован URL оригинала!");
        };
        img.src = bestUrl;
    });
});

api.map('yf', 'ya'); // Копировать URL ссылки по подсказке

// --- 2. Навигация по вкладкам (как в Vimium) ---
api.map('J', 'E');   // Предыдущая вкладка (слева)
api.map('K', 'R');   // Следующая вкладка (справа)

// --- 3. История браузера ---
api.map('H', 'S');   // Назад по истории
api.map('L', 'D');   // Вперед по истории

// --- 4. Ссылки и поиск ---
api.map('F', 'gf');       // Открыть ссылку в новой фоновой вкладке
api.map('<Alt-f>', 'cf'); // Открыть несколько ссылок подряд в фоновых вкладках
api.map('o', 'go');       // Открыть URL в текущей вкладке
api.map('O', 't');        // Открыть URL в новой вкладке
api.map('ge', ';U');      // Редактировать текущий URL в текущей вкладке
api.map('gE', ';u');      // Редактировать текущий URL в новой вкладке

// --- 5. Встроенный Vim-редактор ---
api.aceVimMap('jk', '<Esc>', 'insert');

// Копирование в системный буфер обмена по y (в Normal и Visual режимах)
api.aceVimMap('y', '"+y', 'normal');
api.aceVimMap('y', '"+y', 'visual');
api.aceVimMap('yy', '"+yy', 'normal');

// --- 6. Темная тема для поиска, интерфейса и Vim-редактора ---
settings.theme = `
html, body {
    background: transparent !important;
    background-color: transparent !important;
}
.sk_theme {
    font-family: Input Sans Condensed, Charcoal, sans-serif;
    font-size: 10pt;
    background: #1e2127;
    color: #abb2bf;
}
.sk_theme tbody {
    color: #fff;
}
.sk_theme input {
    color: #e6e6e6;
    background: #1e2127;
}
.sk_theme .url {
    color: #61afef;
}
.sk_theme .annotation {
    color: #56b6c2;
}
.sk_theme .omnibar_highlight {
    color: #e5c07b;
    font-weight: bold;
}
.sk_theme .omnibar_timestamp {
    color: #98c379;
}
.sk_theme .omnibar_visitcount {
    color: #c678dd;
}
.sk_theme #sk_omnibarSearchResult ul li:nth-child(odd) {
    background: #252932;
}
.sk_theme #sk_omnibarSearchResult ul li.focused {
    background: #353b45;
}
#sk_status, #sk_find {
    font-size: 14pt;
    background: #1e2127;
    color: #abb2bf;
    border: 1px solid #353b45;
}
.sk_theme .separator {
    color: #5c6370;
}

/* Темная тема для встроенного Vim-редактора (Ace) */
#sk_editor {
    background: #1e2127 !important;
}
.ace-chrome, .ace-chrome .ace_gutter, .ace_dialog, .ace_dialog-bottom {
    background-color: #1e2127 !important;
    color: #abb2bf !important;
}
.ace-chrome .ace_gutter-active-line, .ace-chrome .ace_marker-layer .ace_active-line {
    background-color: #282c34 !important;
}
.ace-chrome .ace_cursor {
    color: #abb2bf !important;
}
.normal-mode .ace_cursor {
    background-color: #e5c07b !important;
    border: 1px solid #e5c07b !important;
    opacity: 0.8 !important;
}
.ace-chrome .ace_marker-layer .ace_selection {
    background: #3e4451 !important;
}
.ace-chrome .ace_print-margin {
    visibility: hidden !important;
}
`;

// Темный стиль для самих букв-подсказок (f / F)
api.Hints.style(`
    font-family: monospace;
    font-size: 10pt;
    line-height: 1;
    padding: 1px 3px;
    background: #1e2127;
    color: #e5c07b;
    border: 1px solid #5c6370;
`);
