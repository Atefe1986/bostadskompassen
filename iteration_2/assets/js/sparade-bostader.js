// Sparade bostäder: bostäder som den inloggade (demo)profilen har sparat med bokmärket i
// sökresultatet. Samma lagring som bokmärket använder (bkStore.homes, i den här webbläsaren).
// Ingenting skickas någonstans. Sparade frågor visas i Mina frågor, inte här.
(() => {
  const { bkData, bkStore, bk } = window;
  const { L, esc, showToast, lang } = bk;
  const { fmt } = bkData;

  const listEl = document.getElementById('saved-homes');
  const accountLine = document.getElementById('account-line');
  const NEXT = '7_Sparade_bostader.html';

  const findLink = () => `<a href="1_Sokresultat.html" class="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded bg-brand hover:bg-brand-dark text-white text-label-lg"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">search</span>${L('Hitta en bostad', 'Find a home')}</a>`;

  function homeCard(p, l) {
    const photo = p.photo
      ? `<img class="w-full h-full object-cover" alt="${esc(p.alt.list[l])}" src="${p.photo.list}"/>`
      : `<span class="w-full h-full flex items-center justify-center"><span class="material-symbols-outlined text-[28px] text-sage" aria-hidden="true">image_not_supported</span></span>`;
    return `<li class="bg-white border border-line rounded-lg overflow-hidden flex">
      <a href="2_Bostaden.html?p=${encodeURIComponent(p.id)}" class="flex-1 min-w-0 flex gap-3 p-3 hover:bg-sand/50">
        <span class="w-20 h-20 shrink-0 rounded overflow-hidden bg-badge">${photo}</span>
        <span class="min-w-0 flex flex-col gap-0.5">
          <span class="text-label-lg text-ink">${esc(p.street)}, ${esc(p.city)}</span>
          <span class="text-body-sm text-brand">${esc(p.brf)}</span>
          <span class="text-body-sm text-muted">${fmt.rooms(p.rooms, l)} · ${fmt.sqm(p.size)}</span>
          <span class="text-body-sm text-ink">${fmt.kr(p.price)} · ${fmt.fee(p.fee, l)}</span>
        </span>
      </a>
      <button type="button" data-unsave="${esc(p.id)}" aria-label="${esc(L(`Sluta spara ${p.street}`, `Stop saving ${p.street}`))}" class="self-start m-1 w-11 h-11 rounded-full flex items-center justify-center text-brand hover:bg-sand shrink-0">
        <span class="material-symbols-outlined fill text-[22px]" aria-hidden="true">bookmark</span>
      </button>
    </li>`;
  }

  function render() {
    const s = bkStore.session();
    const l = lang();
    if (!s) {
      accountLine.textContent = '';
      listEl.innerHTML = `<section class="bg-white border border-line rounded-lg p-4 flex flex-col gap-3" aria-labelledby="need-login">
          <span class="w-11 h-11 rounded-full bg-sage-soft flex items-center justify-center" aria-hidden="true"><span class="material-symbols-outlined text-brand text-[24px]">lock</span></span>
          <h2 id="need-login" class="text-h3 text-ink">${L('Logga in för att se dina sparade bostäder', 'Sign in to see your saved homes')}</h2>
          <p class="text-body text-muted">${L('Bostäder sparas per profil, så att ingen annan som använder webbläsaren ser dem.', 'Homes are saved per profile, so that nobody else using the browser sees them.')}</p>
          <span class="flex flex-col gap-2">
            <a href="0_Logga_in.html?m=email&amp;next=${NEXT}" class="flex items-center justify-center gap-2 w-full min-h-[48px] rounded bg-brand hover:bg-brand-dark text-white text-label-lg"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">mail</span>${L('Fortsätt med e-post', 'Continue with email')}</a>
            <a href="0_Logga_in.html?m=bankid&amp;next=${NEXT}" class="flex items-center justify-center gap-2 w-full min-h-[48px] rounded bg-white border-[1.5px] border-brand text-brand text-label-lg hover:bg-sand"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">verified_user</span>${L('Fortsätt med BankID', 'Continue with BankID')}</a>
          </span>
        </section>`;
      return;
    }
    accountLine.innerHTML = `${L('Inloggad som', 'Signed in as')} <span class="font-semibold text-ink break-all">${esc(bk.accountName(s))}</span> · <a href="8_Konto.html" class="text-brand underline underline-offset-4">${L('Konto', 'Account')}</a>`;

    // Bara bostäder som finns i prototypens data visas; okända id:n hoppas över.
    const homes = bkStore.homes.list().map(bkData.byId).filter(Boolean);
    if (!homes.length) {
      listEl.innerHTML = `<section class="bg-white border border-dashed border-sage rounded-lg p-5 flex flex-col items-center text-center gap-3" aria-labelledby="empty-heading">
          <span class="material-symbols-outlined text-[32px] text-sage" aria-hidden="true">bookmark</span>
          <h2 id="empty-heading" class="text-h3 text-ink">${L('Du har inga sparade bostäder än', 'You have no saved homes yet')}</h2>
          <p class="text-body text-muted">${L('Tryck på bokmärket på en bostad i sökresultatet, så hamnar den här.', 'Tap the bookmark on a home in the search results, and it will appear here.')}</p>
          ${findLink()}
        </section>`;
      return;
    }
    const n = homes.length;
    listEl.innerHTML = `<p class="text-label-lg text-ink">${L(`${n} sparad${n === 1 ? '' : 'e'} ${n === 1 ? 'bostad' : 'bostäder'}`, `${n} saved ${n === 1 ? 'home' : 'homes'}`)}</p>
      <ul class="flex flex-col gap-3">${homes.map(p => homeCard(p, l)).join('')}</ul>`;
  }

  listEl.addEventListener('click', e => {
    const b = e.target.closest('[data-unsave]');
    if (!b) return;
    try { bkStore.homes.toggle(b.dataset.unsave); } catch {
      showToast(L('Ändringen kunde inte sparas. Webbläsaren tillåter kanske inte lagring här.', 'The change could not be saved. The browser may not allow storage here.'), { tone: 'error' });
      return;
    }
    render();
    document.querySelector('main h1').focus();
    showToast(L('Bostaden är inte längre sparad.', 'The home is no longer saved.'), { icon: 'bookmark_remove' });
  });

  render();
  document.addEventListener('bk:langchange', render);
  // Ett bokmärke som sätts i en annan flik syns här.
  window.addEventListener('storage', e => { if (e.key && e.key.startsWith('bk:v1')) render(); });
})();
