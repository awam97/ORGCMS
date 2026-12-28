const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('mediaFileInput');
const uploadForm = document.getElementById('mediaUploadForm');

const setDropActive = (active) => {
    dropZone.classList.toggle('bg-primary-subtle', active);
    dropZone.classList.toggle('border-primary', active);
};

const handlePickedFiles = async (files) => {
    await handleFiles(files);
    fileInput.value = '';
};

fileInput.addEventListener('change', () => {
    handlePickedFiles(fileInput.files);
});

['dragenter', 'dragover', 'dragend', 'drop'].forEach((eventName) => {
    document.addEventListener(eventName, (event) => {
        event.preventDefault();
        event.stopPropagation();
    });
});

['dragenter', 'dragover'].forEach((eventName) => {
    dropZone.addEventListener(eventName, () => setDropActive(true));
});

['dragleave', 'dragend', 'drop'].forEach((eventName) => {
    dropZone.addEventListener(eventName, () => setDropActive(false));
});

dropZone.addEventListener('drop', (event) => {
    const files = event.dataTransfer?.files;
    if (files && files.length) {
        handlePickedFiles(files);
    }
});

async function handleFiles(files) {
    let uploaded = false;
    for (const file of files) {
        const formData = new FormData(uploadForm);
        formData.set('file', file);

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
                uploaded = true;
            } else {
                alert((data && data.message) || 'فشل رفع الملف.');
            }
        } catch (err) {
            console.error('Media upload response error:', err);
            uploaded = true;
        }
    }

    if (uploaded) {
        location.reload();
    }
}

async function deleteMedia(id) {
    if (!confirm('هل أنت متأكد من حذف هذا الملف؟')) return;

    try {
        const res = await fetch(`/admin/media/delete/${id}`, {
            method: 'POST',
            headers: { 'X-Requested-With': 'XMLHttpRequest' }
        });
        const data = await res.json();
        if (data.success) {
            location.reload();
        }
    } catch (err) {
        console.error(err);
    }
}

document.querySelectorAll('[data-delete-media]').forEach((button) => {
    button.addEventListener('click', () => deleteMedia(button.dataset.deleteMedia));
});
