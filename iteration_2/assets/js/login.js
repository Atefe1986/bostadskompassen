// Startsidan (0_Start.html) och demoinloggningen (0_Logga_in.html).
//
// Projektet har ingen server för inloggning och inga nycklar till någon e-posttjänst eller BankID.
// Därför är båda vägarna demoflöden som körs helt i webbläsaren och är märkta så:
//  - E-post: adressen används bara som namn på profilen. Inget mejl skickas; koden visas på skärmen.
//  - BankID (demo): ingen identifiering görs. Användaren väljer en påhittad demoprofil.
// Efter inloggning skickas användaren tillbaka till ?next= (bara sidor i prototypen) eller till sök.
(() => {
  const { bkStore, bk } = window;
  const { L, esc, flash } = bk;

  // Bara sidor i prototypen, t.ex. "5_Fraga.html?p=…&topic=…". Aldrig en annan webbplats.
  function safeNext() {
    const next = bk.params.get('next') || '';
    return /^[0-9]_[A-Za-z_]+\.html(\?[\w=&%.-]*)?$/.test(next) ? next : '1_Sokresultat.html';
  }

  function finish(session) {
    bkStore.signIn(session);
    const s = bkStore.session();
    const bankid = s.method === 'bankid-demo';
    flash(`Du är inloggad som ${bankid ? 'BankID-användare' : s.email}.`,
      `You are signed in as ${bankid ? 'BankID user' : s.email}.`, 'how_to_reg');
    location.href = safeNext();
  }

  // ---------- Startsidan ----------
  const signedIn = document.getElementById('signed-in');
  if (signedIn) {
    const signedOut = document.getElementById('signed-out');
    function render() {
      const s = bkStore.session();
      signedOut.classList.toggle('hidden', !!s);
      signedIn.classList.toggle('hidden', !s);
      if (!s) { signedIn.innerHTML = ''; return; }
      signedIn.innerHTML = `
        <h2 class="text-h3 text-ink">${L('Du är inloggad', 'You are signed in')}</h2>
        <p class="flex items-center gap-2 text-body text-ink"><span class="material-symbols-outlined text-[22px] text-brand" aria-hidden="true">account_circle</span><span class="font-semibold break-all">${esc(bk.accountName(s))}</span></p>
        <p class="text-body-sm text-muted">${esc(bk.methodName(s))}</p>
        <a href="1_Sokresultat.html" class="flex items-center justify-center gap-2 w-full min-h-[48px] rounded bg-brand hover:bg-brand-dark text-white text-label-lg">${L('Fortsätt till bostäderna', 'Continue to the homes')}<span class="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_forward</span></a>
        <div class="flex flex-wrap gap-x-4">
          <a href="7_Mina_fragor.html" class="inline-flex items-center min-h-[44px] text-label-lg text-brand underline underline-offset-4">${L('Mina frågor', 'My questions')}</a>
          <button type="button" id="sign-out" class="inline-flex items-center min-h-[44px] text-label-lg text-brand underline underline-offset-4">${L('Logga ut', 'Sign out')}</button>
        </div>`;
      document.getElementById('sign-out').addEventListener('click', () => {
        bkStore.signOut();
        render();
        bk.showToast(L('Du är utloggad.', 'You are signed out.'), { icon: 'logout' });
        signedOut.querySelector('a').focus();
      });
    }
    render();
    document.addEventListener('bk:langchange', render);
    return;
  }

  // ---------- Inloggning ----------
  const method = bk.params.get('m') === 'bankid' ? 'bankid' : 'email';
  document.getElementById(method).classList.remove('hidden');
  // Behåll ?next= när man byter väg eller går tillbaka.
  const nextQ = bk.params.get('next') ? `&next=${encodeURIComponent(bk.params.get('next'))}` : '';
  document.querySelectorAll('[data-switch]').forEach(a => { a.href = `0_Logga_in.html?m=${a.dataset.switch}${nextQ}`; });

  const showError = (el, input, sv, en) => {
    el.innerHTML = `<span class="material-symbols-outlined text-[16px]" aria-hidden="true">error</span><span>${esc(L(sv, en))}</span>`;
    el.classList.remove('hidden');
    input.setAttribute('aria-invalid', 'true');
    input.focus();
  };
  const clearError = (el, input) => { el.classList.add('hidden'); el.innerHTML = ''; input.removeAttribute('aria-invalid'); };

  if (method === 'email') {
    const emailForm = document.getElementById('email-form');
    const codeForm = document.getElementById('code-form');
    const emailInput = document.getElementById('email-input');
    const emailError = document.getElementById('email-error');
    const codeInput = document.getElementById('code-input');
    const codeError = document.getElementById('code-error');
    const codeSent = document.getElementById('code-sent');
    let email = '';
    let code = '';

    const renderSent = () => { codeSent.textContent = L(`Inget mejl har skickats till ${email} – i testinloggningen visas koden här.`, `No email has been sent to ${email} – in the test sign-in, the code is shown here.`); };

    emailForm.addEventListener('submit', e => {
      e.preventDefault();
      const value = emailInput.value.trim();
      if (!value) return showError(emailError, emailInput, 'Skriv din e-postadress.', 'Enter your email address.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return showError(emailError, emailInput, 'Skriv en hel e-postadress, till exempel namn@exempel.se.', 'Enter a full email address, for example name@example.com.');
      clearError(emailError, emailInput);
      email = value.toLowerCase();
      code = String(Math.floor(100000 + Math.random() * 900000));
      document.getElementById('demo-code').textContent = code;
      renderSent();
      emailForm.classList.add('hidden');
      codeForm.classList.remove('hidden');
      codeInput.value = '';
      codeInput.focus();
    });

    codeForm.addEventListener('submit', e => {
      e.preventDefault();
      const value = codeInput.value.replace(/\s/g, '');
      if (!value) return showError(codeError, codeInput, 'Skriv koden.', 'Enter the code.');
      if (value !== code) return showError(codeError, codeInput, 'Koden stämmer inte. Skriv koden som visas ovanför.', 'The code does not match. Enter the code shown above.');
      clearError(codeError, codeInput);
      try {
        finish({ method: 'email', id: `email:${email}`, label: email, email });
      } catch {
        showError(codeError, codeInput, 'Inloggningen kunde inte sparas. Webbläsaren tillåter kanske inte lagring.', 'The sign-in could not be saved. The browser may not allow storage.');
      }
    });

    document.getElementById('change-email').addEventListener('click', () => {
      codeForm.classList.add('hidden');
      emailForm.classList.remove('hidden');
      clearError(codeError, codeInput);
      emailInput.focus();
    });

    document.addEventListener('bk:langchange', () => { if (email) renderSent(); });
  } else {
    const form = document.getElementById('bankid-form');
    const wait = document.getElementById('bankid-wait');
    const start = document.getElementById('bankid-start');
    let timer = null;

    function renderWait() {
      wait.innerHTML = `<p class="inline-flex items-center gap-2 text-body text-ink"><span class="material-symbols-outlined text-[20px] text-brand animate-spin" aria-hidden="true">progress_activity</span>${L('Loggar in …', 'Signing in …')}</p>
        <button type="button" id="bankid-cancel" class="self-start inline-flex items-center gap-1 min-h-[44px] px-4 rounded border-[1.5px] border-brand text-brand text-label-lg">${L('Avbryt', 'Cancel')}</button>`;
      document.getElementById('bankid-cancel').addEventListener('click', cancel);
    }
    function cancel() {
      clearTimeout(timer);
      timer = null;
      wait.classList.add('hidden');
      wait.classList.remove('flex');
      start.disabled = false;
      start.classList.remove('hidden');
      bk.showToast(L('Inloggningen avbröts.', 'The sign-in was cancelled.'));
      start.focus();
    }

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (timer) return;
      const persona = 'A'; // en enda testprofil för BankID
      start.disabled = true;
      start.classList.add('hidden');
      renderWait();
      wait.classList.remove('hidden');
      wait.classList.add('flex');
      document.getElementById('bankid-cancel').focus();
      timer = setTimeout(() => {
        try {
          finish({ method: 'bankid-demo', id: `bankid-demo:${persona}`, label: persona });
        } catch {
          cancel();
          bk.showToast(L('Inloggningen kunde inte sparas. Webbläsaren tillåter kanske inte lagring.', 'The sign-in could not be saved. The browser may not allow storage.'), { tone: 'error' });
        }
      }, 1500);
    });
    document.addEventListener('bk:langchange', () => { if (timer) renderWait(); });
  }
})();
