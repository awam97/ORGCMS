document.addEventListener('DOMContentLoaded', function() {
    const settingsForm = document.getElementById('settingsForm');
    const saveBtn = document.getElementById('saveBtn');

    if (settingsForm) {
        settingsForm.addEventListener('submit', function(e) {
            // Normal submission for now to avoid the admin/null JS interference
            // But we already removed the .ajax-form class from the form itself.
            saveBtn.disabled = true;
            saveBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span> حفظ...';
        });
    }

    document.querySelectorAll('input[type="color"]').forEach(function(colorInput) {
        const textInput = colorInput.parentElement.querySelector('input[readonly]');
        if (!textInput) return;
        colorInput.addEventListener('input', function() {
            textInput.value = colorInput.value;
        });
    });

    const orderList = document.getElementById('homepageOrderList');
    const orderInput = document.getElementById('homepageOrderInput');
    if (orderList && orderInput) {
        let draggedItem = null;
        const syncOrder = () => {
            orderInput.value = Array.from(orderList.querySelectorAll('.homepage-order-item'))
                .map(item => item.dataset.section)
                .join(',');
        };
        orderList.querySelectorAll('.homepage-order-item').forEach(item => {
            item.addEventListener('dragstart', () => {
                draggedItem = item;
                item.classList.add('opacity-50');
            });
            item.addEventListener('dragend', () => {
                item.classList.remove('opacity-50');
                draggedItem = null;
                syncOrder();
            });
            item.addEventListener('dragover', event => {
                event.preventDefault();
                if (draggedItem && draggedItem !== item) {
                    const rect = item.getBoundingClientRect();
                    const after = event.clientY > rect.top + rect.height / 2;
                    orderList.insertBefore(draggedItem, after ? item.nextSibling : item);
                }
            });
        });
        syncOrder();
    }
});
