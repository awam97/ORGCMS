document.addEventListener('DOMContentLoaded', function () {
  const loadingOverlay = document.getElementById('globalLoadingOverlay');
  const showLoading = () => loadingOverlay?.classList.add('is-active');
  const hideLoading = () => loadingOverlay?.classList.remove('is-active');

  const navLinks = document.querySelectorAll('.navbar .nav-link');
  navLinks.forEach(function (link) {
    if (link.href === window.location.href) {
      link.classList.add('active');
    }
  });

  document.addEventListener('submit', function (event) {
    const form = event.target;
    if (form instanceof HTMLFormElement) {
      showLoading();
    }
  }, true);

  document.addEventListener('click', function (event) {
    const link = event.target.closest('a[href]');
    if (!link) return;
    if (link.target === '_blank' || link.hasAttribute('download')) return;
    if (link.classList.contains('ajax-form')) return;
    if (link.getAttribute('href')?.startsWith('#')) return;
    showLoading();
  }, true);

  window.addEventListener('pageshow', hideLoading);
});
