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

  function selected(name) {
    var input = form.querySelector('input[name="' + name + '"]:checked');
    return input ? input.value : '';
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    clearError();
    if (!form.reportValidity()) return;

    var payload = {
      name: form.name.value,
      email: form.email.value,
      phone: form.phone.value,
      group: selected('group'),
      time: selected('time'),
      company: form.company.value,
    };

    if (!payload.group) {
      showError("Choose a men's or women's group.");
      return;
    }
    if (!payload.time) {
      showError('Choose a preferred time.');
      return;
    }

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
