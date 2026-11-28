/*
 * Small enhancements for the admin panel. Every feature also works
 * without JavaScript (plain HTML forms), this only makes it nicer.
 */
document.addEventListener('DOMContentLoaded', function () {
  // 1. Ask for confirmation before deleting anything.
  document.querySelectorAll('form[data-confirm]').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      if (!window.confirm(form.getAttribute('data-confirm'))) {
        event.preventDefault();
      }
    });
  });

  // 2. Changing a status in the table saves it immediately.
  document.querySelectorAll('select[data-auto-submit]').forEach(function (select) {
    select.addEventListener('change', function () {
      select.disabled = false;
      select.form.submit();
    });
  });

  // 3. Mobile sidebar.
  var sidebar = document.getElementById('sidebar');
  var backdrop = document.querySelector('[data-close-sidebar]');
  var toggle = document.querySelector('[data-toggle-sidebar]');
  function setSidebar(open) {
    if (!sidebar) return;
    sidebar.classList.toggle('is-open', open);
    if (backdrop) backdrop.classList.toggle('is-open', open);
    if (toggle) toggle.setAttribute('aria-expanded', String(open));
  }
  if (toggle) toggle.addEventListener('click', function () { setSidebar(!sidebar.classList.contains('is-open')); });
  if (backdrop) backdrop.addEventListener('click', function () { setSidebar(false); });
  document.addEventListener('keydown', function (event) { if (event.key === 'Escape') setSidebar(false); });

  // 4. Preview the chosen project image before uploading.
  var fileInput = document.querySelector('[data-preview-input]');
  var preview = document.querySelector('[data-preview]');
  if (fileInput && preview) {
    fileInput.addEventListener('change', function () {
      var file = fileInput.files && fileInput.files[0];
      if (!file || !/^image\/(jpeg|png|webp)$/.test(file.type)) return;
      var image = document.createElement('img');
      image.alt = 'Selected image preview';
      image.src = URL.createObjectURL(file);
      preview.innerHTML = '';
      preview.appendChild(image);
    });
  }
});
