document.querySelectorAll('[data-demo-form]').forEach((form) => {
  const result = form.querySelector('[data-form-result]');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    result.textContent = 'The fields passed browser validation. This example sends and saves nothing.';
  });

  form.addEventListener('input', () => {
    result.textContent = 'Practice only. Nothing is sent or saved.';
  });
});

const button = document.querySelector('#greeting-button');
const message = document.querySelector('#greeting-message');

button.addEventListener('click', () => {
  message.textContent = 'Hello, frontend developer!';
});
