export function initForm() {
  const contactForm = document.getElementById('contact-form');
  const formSuccess = document.getElementById('form-success');
  const formError = document.getElementById('form-error');

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = contactForm.querySelector('[type="submit"]');
    if (submitBtn.disabled) return;
    submitBtn.disabled = true;
    formSuccess.classList.remove('show');
    formError.classList.remove('show');

    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        body: new FormData(contactForm),
        headers: { Accept: 'application/json' }
      });

      if (response.ok) {
        formSuccess.classList.add('show');
        contactForm.reset();
      } else {
        formError.classList.add('show');
      }
    } catch {
      formError.classList.add('show');
    } finally {
      submitBtn.disabled = false;
    }
  });
}
