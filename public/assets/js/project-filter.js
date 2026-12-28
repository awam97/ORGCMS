document.addEventListener('DOMContentLoaded', function () {
  const filterLinks = document.querySelectorAll('#projectFilters .nav-link');
  const projectItems = document.querySelectorAll('.project-item');

  filterLinks.forEach(function (link) {
    link.addEventListener('click', function (event) {
      event.preventDefault();
      filterLinks.forEach((other) => other.classList.remove('active'));
      link.classList.add('active');

      const wanted = link.getAttribute('data-filter');
      projectItems.forEach(function (item) {
        if (wanted === 'all' || item.getAttribute('data-status') === wanted) {
          item.style.display = 'block';
          item.style.opacity = '0';
          setTimeout(function () {
            item.style.transition = 'opacity 0.4s ease';
            item.style.opacity = '1';
          }, 10);
        } else {
          item.style.display = 'none';
        }
      });
    });
  });
});
