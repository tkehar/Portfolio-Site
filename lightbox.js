/* Lightbox: dimmed overlay, scrollable image stack + meta column (Figma Lightbox Image frames). */
(function () {
    var lightbox;
    var galleryEl;
    var metaEl;

    function ensureOverlay() {
        var existing = document.getElementById('lightbox');
        if (existing) return existing;

        var overlay = document.createElement('div');
        overlay.className = 'lightbox';
        overlay.id = 'lightbox';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-labelledby', 'lightboxTitle');
        overlay.setAttribute('aria-hidden', 'true');
        overlay.innerHTML =
            '<div class="lightbox-backdrop" data-close></div>' +
            '<div class="lightbox-panel">' +
                '<div class="lightbox-gallery" id="lightboxGallery"></div>' +
                '<div class="lightbox-meta" id="lightboxMeta"></div>' +
                '<button class="lightbox-close" type="button" aria-label="Close" data-close>' +
                    '<img src="Assets/Icons/Cancel-light.svg" alt="">' +
                '</button>' +
            '</div>';
        document.body.appendChild(overlay);
        return overlay;
    }

    function detailMarkup(details) {
        if (!details || !details.length) return '';
        return details.map(function (item) {
            return (
                '<div class="lightbox-detail">' +
                    '<p class="lightbox-detail__label">' + item.label + '</p>' +
                    '<p class="lightbox-detail__value">' + item.value + '</p>' +
                '</div>'
            );
        }).join('');
    }

    function paragraphMarkup(text) {
        return String(text || '')
            .split(/\n\n+/)
            .map(function (chunk) { return chunk.trim(); })
            .filter(Boolean)
            .map(function (chunk) {
                return '<p class="lightbox-summary">' + chunk.replace(/\n/g, '<br>') + '</p>';
            })
            .join('');
    }

    function renderEntry(entry) {
        galleryEl.innerHTML = (entry.images || []).map(function (src) {
            return '<img class="lightbox-img" src="' + src + '" alt="">';
        }).join('');

        var html = '';
        html += '<h2 class="lightbox-title" id="lightboxTitle">' + (entry.title || '') + '</h2>';
        if (entry.subtitle) html += '<p class="lightbox-subtitle">' + entry.subtitle + '</p>';
        html += detailMarkup(entry.details);

        if (entry.skillsTitle) {
            if (entry.summaryTitle && entry.summary) {
                html += '<p class="lightbox-section-label">' + entry.summaryTitle + '</p>';
                html += paragraphMarkup(entry.summary);
            }
            if (entry.skills) {
                html += '<p class="lightbox-section-label">' + entry.skillsTitle + '</p>';
                html += '<p class="lightbox-skills">' + entry.skills + '</p>';
            }
        } else {
            if (entry.skills) html += '<p class="lightbox-skills">' + entry.skills + '</p>';
            if (entry.summaryTitle && entry.summary) {
                html += '<p class="lightbox-section-label">' + entry.summaryTitle + '</p>';
                html += paragraphMarkup(entry.summary);
            }
        }

        metaEl.innerHTML = html;
    }

    function openEntry(entryOrId) {
        var entry = entryOrId;
        if (!entry || !lightbox) return;
        renderEntry(entry);
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        lightbox.scrollTop = 0;
        document.body.style.overflow = 'hidden';
    }

    function openSimple(src, title, subtitle) {
        openEntry({
            title: title || '',
            subtitle: subtitle || '',
            images: src ? [src] : []
        });
    }

    function closeLightbox() {
        if (!lightbox) return;
        lightbox.classList.remove('open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    function openFromImage(img, host) {
        var source = host || img;
        openSimple(
            img.src,
            source.getAttribute('data-title') || img.alt,
            source.getAttribute('data-subtitle') || ''
        );
    }

    function init() {
        lightbox = ensureOverlay();
        galleryEl = document.getElementById('lightboxGallery');
        metaEl = document.getElementById('lightboxMeta');

        lightbox.querySelectorAll('[data-close]').forEach(function (el) {
            el.addEventListener('click', closeLightbox);
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLightbox();
        });

        document.querySelectorAll('img.lightbox-image').forEach(function (img) {
            img.style.cursor = 'zoom-in';
            img.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();
                openFromImage(img);
            });
        });

        document.querySelectorAll('.lightbox-image:not(img)').forEach(function (host) {
            host.style.cursor = 'zoom-in';
            host.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();
                var img = host.querySelector('img');
                if (img) openFromImage(img, host);
            });
        });

        window.portfolioLightbox = {
            open: openSimple,
            openEntry: openEntry,
            close: closeLightbox
        };
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
