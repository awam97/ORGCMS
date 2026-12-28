document.addEventListener('DOMContentLoaded', function () {
  const { labels, open } = JSON.parse(document.getElementById('event-enroll-data').textContent);
  const modalElement = document.getElementById('eventEnrollModal');
  if (!modalElement) return;

  const modal = bootstrap.Modal.getOrCreateInstance(modalElement);
  const form = modalElement.querySelector('form');
  const errorHost = modalElement.querySelector('[data-enroll-error]');
  const bodyHost = modalElement.querySelector('[data-enroll-body]');

  function showError(message) {
    errorHost.textContent = message;
    errorHost.classList.remove('d-none');
  }

  form?.addEventListener('submit', async function (event) {
    event.preventDefault();
    const submitButton = form.querySelector('button[type="submit"]');
    const buttonText = submitButton.innerHTML;
    errorHost.textContent = '';
    errorHost.classList.add('d-none');
    submitButton.disabled = true;
    submitButton.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>' + labels.loading;

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
      });
      const data = await response.json();
      if (!data.success) {
        showError(data.message || labels.failed);
        return;
      }
      bodyHost.innerHTML = `
        <div class="text-center py-4">
          <div class="success-check mx-auto mb-4"><i class="bi bi-check-lg"></i></div>
          <h3 class="fw-bold mb-3">${labels.success}</h3>
          <p class="text-muted mb-0">${data.message || labels.success}</p>
        </div>
        <div class="d-flex justify-content-center mt-4">
          <button type="button" class="btn btn-primary rounded-pill px-5" data-bs-dismiss="modal">${labels.close}</button>
        </div>`;
      modal.show();
    } catch (error) {
      showError(labels.failed);
    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML = buttonText;
      // main.js shows the page-wide spinner on every form, but this form stays on the page.
      document.getElementById('globalLoadingOverlay')?.classList.remove('is-active');
    }
  });

  if (open) modal.show();
});
