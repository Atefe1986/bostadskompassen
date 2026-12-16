// Konto: vem som är inloggad (demo), vad som är sparat, logga ut och radera sparade frågor.
(() => {
  const { bkStore, bk } = window;
  const { L, esc, showToast, flash, lang } = bk;
  const el = document.getElementById('account');
  let confirmDelete = false;

  function render() {
    const s = bkStore.session();
    if (!s) {
      el.innerHTML = `<section class="bg-white border border-line rounded-lg p-4 flex flex-col gap-3" aria-labelledby="acc-out">
          <h2 id="acc-out" class="text-h3 text-ink">${L('Du är inte inloggad', 'You are not signed in')}</h2>
          <p class="text-body text-muted">${L('Logga in för att spara frågor och bostäder. Du kan också utforska utan att logga in.', 'Sign in to save questions and homes. You can also explore without signing in.')}</p>
          <a href="0_Logga_in.html?m=email&amp;next=8_Konto.html" class="flex items-center justify-center gap-2 w-full min-h-[48px] rounded bg-brand hover:bg-brand-dark text-white text-label-lg"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">mail</span>${L('Fortsätt med e-post', 'Continue with email')}</a>
          <a href="0_Logga_in.html?m=bankid&amp;next=8_Konto.html" class="flex items-center justify-center gap-2 w-full min-h-[48px] rounded bg-white border-[1.5px] border-brand text-brand text-label-lg hover:bg-sand"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">verified_user</span>${L('Fortsätt med BankID', 'Continue with BankID')}</a>
        </section>`;
      return;
    }
    const nq = bkStore.questions.list().length;
    const nh = bkStore.homes.list().filter(id => window.bkData.byId(id)).length; // bara bostäder som finns i demon
    const since = window.bkData.fmt.date(s.since, lang());
    el.innerHTML = `<section class="bg-white border border-line rounded-lg p-4 flex flex-col gap-3" aria-labelledby="acc-name">
        <div class="flex items-center gap-3">
          <span class="w-11 h-11 rounded-full bg-sage-soft flex items-center justify-center shrink-0" aria-hidden="true"><span class="material-symbols-outlined text-brand text-[24px]">account_circle</span></span>
          <div class="min-w-0">
            <h2 id="acc-name" class="text-h3 text-ink break-all">${esc(bk.accountName(s))}</h2>
            <p class="text-body-sm text-muted">${esc(bk.methodName(s))}</p>
          </div>
        </div>
        <dl class="grid grid-cols-2 gap-2">
          <div class="bg-sand rounded p-3"><dt class="text-label-sm text-muted">${L('Sparade frågor', 'Saved questions')}</dt><dd class="text-h3 text-ink">${nq}</dd></div>
          <div class="bg-sand rounded p-3"><dt class="text-label-sm text-muted">${L('Sparade bostäder', 'Saved homes')}</dt><dd class="text-h3 text-ink">${nh}</dd></div>
        </dl>
        <p class="text-body-sm text-muted">${L(`Inloggad sedan ${since}. Uppgifterna finns kvar i den här webbläsaren när du loggar ut, och visas igen när du loggar in med samma profil.`, `Signed in since ${since}. Your data stays in this browser when you sign out, and is shown again when you sign in with the same profile.`)}</p>
        <a href="7_Mina_fragor.html" class="flex items-center justify-center gap-2 w-full min-h-[48px] rounded bg-white border-[1.5px] border-brand text-brand text-label-lg hover:bg-sand"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">quiz</span>${L('Mina frågor', 'My questions')}</a>
        <button type="button" id="sign-out" class="flex items-center justify-center gap-2 w-full min-h-[48px] rounded bg-brand hover:bg-brand-dark text-white text-label-lg"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">logout</span>${L('Logga ut', 'Sign out')}</button>
      </section>
      ${nq ? `<section class="bg-white border border-line rounded-lg p-4 flex flex-col gap-3" aria-labelledby="acc-del">
        <h2 id="acc-del" class="text-label-lg text-ink">${L('Radera sparade frågor', 'Delete saved questions')}</h2>
        ${confirmDelete ? `<div class="bg-birch-soft rounded p-3 flex flex-col gap-2" role="group" aria-labelledby="acc-del-q">
            <p id="acc-del-q" class="text-body-sm text-ink font-semibold">${L(`Radera alla ${nq} sparade frågor för den här profilen? Det går inte att ångra.`, `Delete all ${nq} saved questions for this profile? This cannot be undone.`)}</p>
            <div class="flex flex-wrap gap-2">
              <button type="button" id="del-yes" class="inline-flex items-center gap-1 min-h-[44px] px-3 rounded bg-ink text-white text-label-lg">${L('Ja, radera', 'Yes, delete')}</button>
              <button type="button" id="del-no" class="inline-flex items-center gap-1 min-h-[44px] px-3 rounded border-[1.5px] border-brand text-brand bg-white text-label-lg">${L('Avbryt', 'Cancel')}</button>
            </div></div>`
          : `<button type="button" id="del-ask" class="self-start inline-flex items-center gap-1 min-h-[44px] text-label-lg text-birch-ink"><span class="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>${L('Radera alla mina sparade frågor', 'Delete all my saved questions')}</button>`}
      </section>` : ''}`;

    document.getElementById('sign-out').addEventListener('click', () => {
      bkStore.signOut();
      flash('Du är utloggad. Dina sparade frågor finns kvar till nästa gång du loggar in.', 'You are signed out. Your saved questions are kept until you sign in again.', 'logout');
      location.href = '0_Start.html';
    });
    document.getElementById('del-ask')?.addEventListener('click', () => { confirmDelete = true; render(); document.getElementById('del-yes').focus(); });
    document.getElementById('del-no')?.addEventListener('click', () => { confirmDelete = false; render(); document.getElementById('del-ask')?.focus(); });
    document.getElementById('del-yes')?.addEventListener('click', () => {
      try { bkStore.questions.removeAll(); } catch {
        showToast(L('Frågorna kunde inte raderas.', 'The questions could not be deleted.'), { tone: 'error' });
        return;
      }
      confirmDelete = false;
      render();
      document.getElementById('sign-out').focus();
      showToast(L('Alla sparade frågor är raderade.', 'All saved questions are deleted.'), { icon: 'delete' });
    });
  }

  render();
  document.addEventListener('bk:langchange', render);
})();
