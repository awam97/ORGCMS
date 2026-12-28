// Behaviour shared by every control panel screen.

// Buttons that delete ask first.
document.addEventListener('click', function (event) {
    const button = event.target.closest('[data-confirm]');
    if (button && !confirm(button.dataset.confirm)) {
        event.preventDefault();
        event.stopImmediatePropagation();
    }
}, true);

function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);
}

window.addEventListener('load', function () {
    document.body.classList.add('is-ready');
    document.body.classList.remove('is-loading');
});

document.addEventListener('DOMContentLoaded', function() {
    const adminModal = new bootstrap.Modal(document.getElementById('adminModal'));
    const modalBody = document.getElementById('adminModalBody');
    const modalTitle = document.getElementById('adminModalLabel');
    const globalLoadingOverlay = document.getElementById('globalLoadingOverlay');

    const showGlobalLoading = () => {
        globalLoadingOverlay?.classList.add('is-active');
    };

    const hideGlobalLoading = () => {
        globalLoadingOverlay?.classList.remove('is-active');
    };

    // Handle Sidebar Toggle
    const menuToggle = document.getElementById('menu-toggle');
    const overlay = document.getElementById('sidebar-overlay');
    const wrapper = document.getElementById('wrapper');

    function toggleSidebar() {
        wrapper.classList.toggle('toggled');
    }

    if (menuToggle) {
        menuToggle.addEventListener('click', function(e) {
            e.preventDefault();
            toggleSidebar();
        });
    }

    if (overlay) {
        overlay.addEventListener('click', function() {
            toggleSidebar();
        });
    }

    // Handle Open Modal (Add/Edit)
    document.addEventListener('click', function(e) {
        const btn = e.target.closest('.ajax-form');
        if (!btn) {
            return;
        }

        e.preventDefault();
        const href = btn.getAttribute('href');
        const url = href ? (href.includes('?') ? (href + '&ajax=1') : (href + '?ajax=1')) : href;
        const rawTitle = (btn.getAttribute('data-modal-title') || btn.getAttribute('title') || btn.textContent || '').trim();
        const title = rawTitle.replace(/^["']+|["']+$/g, '').trim();
        modalTitle.innerText = title || 'تعديل';
        modalBody.innerHTML = '<div class="text-center py-5"><div class="spinner-border text-primary" role="status"></div></div>';
        adminModal.show();
        showGlobalLoading();

        fetch(url, { headers: { 'X-Requested-With': 'XMLHttpRequest' } })
            .then(response => response.text())
            .then(html => {
                const form = new DOMParser().parseFromString(html, 'text/html').getElementById('ajaxForm');
                if (!form) throw new Error('No form in the answer');
                modalBody.innerHTML = '<div class="modal-body-inner">' + form.innerHTML + '</div>';
                initSliderFocusPicker(modalBody);

                const triggerTabList = [].slice.call(modalBody.querySelectorAll('button[data-bs-toggle="tab"]'));
                triggerTabList.forEach(function (triggerEl) {
                    new bootstrap.Tab(triggerEl);
                });

                if (typeof initTinyMCE === 'function') {
                    initTinyMCE();
                }
            })
            .catch(() => {
                modalBody.innerHTML = '<div class="alert alert-danger m-4">خطأ في تحميل الوسائط</div>';
            })
            .finally(() => {
                hideGlobalLoading();
            });
    });

    function initSliderFocusPicker(root) {
        root.querySelectorAll('[data-slider-focus-picker]').forEach((picker) => {
            const image = picker.querySelector('[data-focus-image]');
            const placeholder = picker.querySelector('[data-focus-placeholder]');
            const marker = picker.querySelector('[data-focus-marker]');
            const focusXInput = root.querySelector('[data-focus-x]');
            const focusYInput = root.querySelector('[data-focus-y]');
            const fileInput = root.querySelector('input[type="file"][name="image"]');

            const updateMarker = (x, y) => {
                if (marker) {
                    marker.style.left = `${x}%`;
                    marker.style.top = `${y}%`;
                }
                if (image) {
                    image.style.objectPosition = `${x}% ${y}%`;
                }
                if (focusXInput) {
                    focusXInput.value = x.toFixed(2);
                }
                if (focusYInput) {
                    focusYInput.value = y.toFixed(2);
                }
            };

            const setPreviewFromFile = (file) => {
                if (!file || !image || !placeholder) {
                    return;
                }

                const reader = new FileReader();
                reader.onload = (event) => {
                    image.src = event.target.result;
                    image.classList.remove('d-none');
                    placeholder.classList.add('d-none');
                    updateMarker(50, 50);
                };
                reader.readAsDataURL(file);
            };

            const initialX = parseFloat(focusXInput?.value || '50');
            const initialY = parseFloat(focusYInput?.value || '50');
            updateMarker(Number.isFinite(initialX) ? initialX : 50, Number.isFinite(initialY) ? initialY : 50);

            picker.addEventListener('click', (event) => {
                if (!image || image.classList.contains('d-none')) {
                    return;
                }

                const rect = image.getBoundingClientRect();
                const x = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
                const y = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
                updateMarker(x, y);
            });

            if (fileInput) {
                fileInput.addEventListener('change', () => {
                    if (fileInput.files && fileInput.files[0]) {
                        setPreviewFromFile(fileInput.files[0]);
                    }
                });
            }
        });
    }

    document.addEventListener('click', function(e) {
        const pickerBtn = e.target.closest('[data-media-picker-target]');
        if (!pickerBtn) return;

        e.preventDefault();
        const inputId = pickerBtn.getAttribute('data-media-picker-target');
        const previewId = pickerBtn.getAttribute('data-media-picker-preview');
        const input = document.getElementById(inputId);
        const preview = previewId ? document.getElementById(previewId) : null;
        const previewWrap = previewId ? document.getElementById(previewId + 'Wrap') : null;

        openMediaLibraryPicker((url) => {
            if (input) {
                input.value = url;
                input.dispatchEvent(new Event('change', { bubbles: true }));
            }
            if (preview) {
                preview.src = url;
            }
            if (previewWrap) {
                previewWrap.style.display = '';
            }
        });
    });

    // Handle AJAX Form Submission
    document.addEventListener('submit', function(e) {
        const form = e.target.closest('#adminModalBody form');
        if (form) {
            e.preventDefault();
            if (typeof tinymce !== 'undefined') {
                tinymce.triggerSave();
            }
            const formData = new FormData(form);
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn.innerHTML;

            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span> حفظ...';
            showGlobalLoading();

            fetch(form.action, {
                method: 'POST',
                body: formData,
                headers: { 'X-Requested-With': 'XMLHttpRequest' }
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    adminModal.hide();
                    location.reload(); // Simple reload to show changes
                } else {
                    alert(data.message || 'حدث خطأ أثناء حفظ البيانات.');
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalBtnText;
                }
            })
            .catch(error => {
                console.error('Error:', error);
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnText;
            })
            .finally(() => {
                hideGlobalLoading();
            });
        }
    });

});


function initTinyMCE() {
    tinymce.remove(); // Remove existing instances
    tinymce.init({
        selector: 'textarea.tinymce',
        height: 400,
        menubar: false,
        promotion: false,
        relative_urls: false,
        base_url: '/assets/vendor/tinymce',
        suffix: '.min',
        directionality: 'rtl',
        plugins: [
            'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview',
            'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen',
            'insertdatetime', 'media', 'table', 'help', 'wordcount'
        ],
        toolbar: 'undo redo | blocks | ' +
            'bold italic backcolor | alignleft aligncenter ' +
            'alignright alignjustify | bullist numlist outdent indent | ' +
            'removeformat | image media table | help',
        content_style: 'body { font-family:"IBM Plex Sans Arabic", "Poppins", Helvetica, Arial, sans-serif; font-size:16px }',
        image_title: true,
        automatic_uploads: true,
        file_picker_types: 'image media',
        file_picker_callback: (cb, value, meta) => {
            openMediaLibraryPicker((url, fileName) => cb(url, { title: fileName }));
        },
    });
}

function openMediaLibraryPicker(selectionCallback) {
    window.mediaPickerSelectionCallback = selectionCallback || null;
    const mediaModalEl = document.getElementById('mediaLibraryModal');
    const mediaModal = bootstrap.Modal.getOrCreateInstance(mediaModalEl);
    mediaModal.show();
    loadMediaPicker();
}

window.openMediaLibraryPicker = openMediaLibraryPicker;

async function loadMediaPicker() {
    const grid = document.getElementById('mediaPickerGrid');
    grid.innerHTML = '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>';
    document.getElementById('globalLoadingOverlay')?.classList.add('is-active');

    try {
        const res = await fetch('/admin/media/list');
        const data = await res.json();
        grid.innerHTML = '';

        data.forEach(item => {
            const col = document.createElement('div');
            col.className = 'col-4 col-md-3 col-lg-2';
            const isImg = item.file_type.includes('image');

            col.innerHTML = `
                <div class="card h-100 border-0 shadow-sm rounded-3 overflow-hidden position-relative media-select-item" data-url="${escapeHtml(item.url)}">
                    ${isImg ?
                        `<img src="${escapeHtml(item.url)}" class="card-img-top" style="height: 100px; object-fit: cover;">` :
                        `<div class="bg-light d-flex align-items-center justify-content-center" style="height: 100px;"><i class="bi bi-file-earmark-play"></i></div>`
                    }
                    <div class="card-body p-1 text-center">
                        <p class="small text-truncate mb-0" style="font-size: 10px;">${escapeHtml(item.file_name)}</p>
                    </div>
                    <button type="button" class="btn btn-danger btn-sm rounded-circle position-absolute top-0 end-0 m-1 media-picker-delete" title="حذف" aria-label="حذف">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            `;
            col.querySelector('.media-picker-delete').onclick = async (event) => {
                event.stopPropagation();
                if (!confirm('هل أنت متأكد أنك تريد الحذف؟')) return;
                const formData = new FormData();
                try {
                    const deleteResponse = await fetch(`/admin/media/delete/${item.id}`, {
                        method: 'POST',
                        body: formData,
                        headers: { 'X-Requested-With': 'XMLHttpRequest' }
                    });
                    const deleteResult = await deleteResponse.json();
                    if (deleteResult.success) {
                        loadMediaPicker();
                    } else {
                        alert(deleteResult.message || 'تعذر حذف ملف الوسائط.');
                    }
                } catch (error) {
                    alert('تعذر حذف ملف الوسائط.');
                }
            };
            col.querySelector('.media-select-item').onclick = () => {
                if (typeof window.mediaPickerSelectionCallback === 'function') {
                    window.mediaPickerSelectionCallback(item.url, item.file_name, item);
                }
                window.mediaPickerSelectionCallback = null;
                bootstrap.Modal.getInstance(document.getElementById('mediaLibraryModal')).hide();
            };
            grid.appendChild(col);
        });
    } catch (err) {
        grid.innerHTML = '<div class="alert alert-danger">خطأ في تحميل الوسائط</div>';
    } finally {
        document.getElementById('globalLoadingOverlay')?.classList.remove('is-active');
    }
}

// Media Picker Upload
document.getElementById('pickerFileInput').onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);

    try {
        const res = await fetch('/admin/media/upload', {
            method: 'POST',
            body: formData,
            headers: { 'X-Requested-With': 'XMLHttpRequest' }
        });
        const responseText = await res.text();
        let data = null;
        try { data = JSON.parse(responseText); } catch (parseError) { data = null; }
        if (data && data.success) {
            loadMediaPicker();
            document.querySelector('[data-bs-target="#browseMedia"]').click();
        } else {
            alert((data && data.message) || 'فشل رفع الملف.');
        }
    } catch (err) {
        console.error('Media picker upload response error:', err);
        loadMediaPicker();
    }
};

// Initialize TinyMCE when modal is shown (fallback)
document.getElementById('adminModal').addEventListener('shown.bs.modal', function () {
    if (typeof initTinyMCE === 'function' && document.querySelector('#adminModalBody textarea.tinymce')) {
        initTinyMCE();
    }
});

