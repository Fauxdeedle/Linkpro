(function () {
  var form = document.getElementById('interest-form');
  var thanks = document.getElementById('interest-thanks');
  var errorEl = document.getElementById('form-error');
  var submitButton = document.getElementById('interest-submit');
  if (!form || !thanks || !errorEl || !submitButton) return;

  var fallback = 'Could not send your response. Please try again.';

  function showError(message) {
    errorEl.hidden = false;
    errorEl.textContent = message;
  }

  function clearError() {
    errorEl.hidden = true;
    errorEl.textContent = '';
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    clearError();
    if (!form.reportValidity()) return;

    var payload = {
      name: form.name.value,
      email: form.email.value,
      phone: form.phone.value,
      company: form.company.value,
    };

    submitButton.disabled = true;
    submitButton.textContent = 'Sending…';

    fetch('/api/small-group-training', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (body) {
          return { ok: response.ok, body: body };
        });
      })
      .then(function (result) {
        if (!result.ok) {
          showError(result.body.error || fallback);
          submitButton.disabled = false;
          submitButton.textContent = 'Join the list';
          return;
        }
        form.hidden = true;
        thanks.hidden = false;
        thanks.focus();
      })
      .catch(function () {
        showError(fallback);
        submitButton.disabled = false;
        submitButton.textContent = 'Join the list';
      });
  });
})();
