// Drag cards to change their order. The grid names the address that saves it.
document.addEventListener('DOMContentLoaded', () => {
    const grid = document.querySelector('[data-sort-url]');
    if (!grid) return;

    let dragged = null;
    const items = () => Array.from(grid.querySelectorAll('[data-sort-id]'));

    const saveOrder = async () => {
        const formData = new FormData();
        items().forEach((item) => formData.append('ids[]', item.dataset.sortId));
        const response = await fetch(grid.dataset.sortUrl, {
            method: 'POST',
            body: formData,
            headers: { 'X-Requested-With': 'XMLHttpRequest' }
        });
        const data = await response.json();
        if (!data.success) {
            throw new Error(data.message);
        }
    };

    items().forEach((item) => {
        item.addEventListener('dragstart', (event) => {
            dragged = item;
            item.classList.add('dragging');
            event.dataTransfer.effectAllowed = 'move';
            event.dataTransfer.setData('text/plain', item.dataset.sortId);
        });

        item.addEventListener('dragend', () => {
            items().forEach((node) => node.classList.remove('dragging', 'drag-over'));
        });

        item.addEventListener('dragover', (event) => {
            event.preventDefault();
            if (item !== dragged) {
                item.classList.add('drag-over');
            }
        });

        item.addEventListener('dragleave', () => item.classList.remove('drag-over'));

        item.addEventListener('drop', async (event) => {
            event.preventDefault();
            if (!dragged || dragged === item) return;

            item.classList.remove('drag-over');
            const order = items();
            if (order.indexOf(dragged) < order.indexOf(item)) {
                item.after(dragged);
            } else {
                item.before(dragged);
            }

            try {
                await saveOrder();
            } catch (error) {
                alert(error.message);
                location.reload();
            }
        });
    });
});
