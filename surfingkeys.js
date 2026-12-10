// 0 quality of life
settings.scrollFallback = true;
api.Hints.setCharacters('sadjklewcmpgh');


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
