(function () {
  var roots = document.querySelectorAll('[data-eldoa-signup]');
  if (!roots.length) return;

  var fallbackError = 'Could not start checkout. Please try again.';

  function money(amount) {
    if (!Number.isInteger(amount)) return '';
    return '$' + amount.toLocaleString('en-US');
  }

  function showError(root, message) {
    var errorEl = root.querySelector('[data-eldoa-error]');
    if (!errorEl) return;
    errorEl.hidden = false;
    errorEl.textContent = message;
  }

  function clearError(root) {
    var errorEl = root.querySelector('[data-eldoa-error]');
    if (!errorEl) return;
    errorEl.hidden = true;
    errorEl.textContent = '';
  }

  function fillDates(root, dates) {
    var select = root.querySelector('[data-eldoa-date]');
    if (!select) return;
    var current = select.value;
    select.innerHTML = '';
    var placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'Choose a Tuesday';
    select.appendChild(placeholder);
    (dates || []).forEach(function (entry) {
      var option = document.createElement('option');
      option.value = entry.date;
      option.textContent = entry.label || entry.when || entry.date;
      select.appendChild(option);
    });
    if (current) select.value = current;
  }

  function setPrice(root, amount) {
    var nodes = root.querySelectorAll('[data-eldoa-price]');
    var label = money(amount);
    nodes.forEach(function (node) {
      node.textContent = label;
    });
  }

  function openForm(root) {
    var form = root.querySelector('[data-eldoa-form]');
    if (!form) return;
    form.hidden = false;
    var date = form.querySelector('[data-eldoa-date]');
    if (date) date.focus();
  }

  function validPhone(value) {
    var trimmed = String(value || '').trim();
    if (!trimmed) return true;
    var digits = trimmed.replace(/\D/g, '');
    return (
      trimmed.length <= 40 &&
      /^[0-9+().\-\s]+$/.test(trimmed) &&
      digits.length >= 10 &&
      digits.length <= 15
    );
  }

  roots.forEach(function (root) {
    var register = root.querySelector('[data-eldoa-open]');
    var form = root.querySelector('[data-eldoa-form]');
    if (register) {
      register.addEventListener('click', function (event) {
        event.preventDefault();
        openForm(root);
      });
    }
    if (window.location.hash === '#signup') {
      openForm(root);
    }
    document.querySelectorAll('a[href="#signup"], a[href="/classes#signup"]').forEach(function (link) {
      link.addEventListener('click', function () {
        openForm(root);
      });
    });
    if (!form) return;

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      clearError(root);

      var date = (form.querySelector('[data-eldoa-date]') || {}).value || '';
      var email = ((form.querySelector('[data-eldoa-email]') || {}).value || '').trim();
      var name = ((form.querySelector('[data-eldoa-name]') || {}).value || '').trim();
      var phone = ((form.querySelector('[data-eldoa-phone]') || {}).value || '').trim();
      var submit = form.querySelector('[data-eldoa-submit]');

      if (!date) {
        showError(root, 'Choose a Tuesday class.');
        return;
      }
      if (!email) {
        showError(root, 'Enter the email that should receive this registration.');
        return;
      }
      if (!validPhone(phone)) {
        showError(root, 'Enter a valid phone number, or leave it blank.');
        return;
      }

      if (submit) {
        submit.disabled = true;
        submit.textContent = 'Redirecting…';
      }

      fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: 'eldoa-class',
          customerEmail: email,
          classDate: date,
          name: name,
          phone: phone,
        }),
      })
        .then(function (response) {
          return response.json().catch(function () { return {}; }).then(function (body) {
            return { ok: response.ok, body: body };
          });
        })
        .then(function (result) {
          if (!result.ok || !result.body.checkoutUrl) {
            throw new Error(result.body.error || fallbackError);
          }
          var checkoutUrl = new URL(result.body.checkoutUrl);
          if (checkoutUrl.protocol !== 'https:') {
            throw new Error('Flute returned an invalid checkout URL.');
          }
          window.location.assign(checkoutUrl.href);
        })
        .catch(function (error) {
          showError(root, error.message || fallbackError);
          if (submit) {
            submit.disabled = false;
            submit.textContent = 'Register';
          }
        });
    });
  });

  fetch('/api/flute-config')
    .then(function (response) {
      return response.json().catch(function () { return {}; });
    })
    .then(function (config) {
      var details = config.eldoaClass || {};
      roots.forEach(function (root) {
        setPrice(root, details.amount);
        fillDates(root, details.dates);
      });
    })
    .catch(function () {
      roots.forEach(function (root) {
        showError(root, 'Class dates could not be loaded. Refresh the page to try again.');
      });
    });
})();
