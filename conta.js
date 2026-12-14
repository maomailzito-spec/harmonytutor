/* I CLIC CHE CONTANO, SENZA COOKIE (dal 14/12/2026, al posto di Google Analytics e del pixel di Facebook).

   A ogni clic su un elemento con `data-conta="evento sistema"` si manda al server delle licenze
   soltanto: l'evento (download, download-cliente, acquista, manuale), il sistema scelto (solo per
   i download), la lingua della pagina e DA DOVE era arrivato il visitatore, ridotto a una
   categoria (facebook, instagram, google…), mai l'indirizzo della pagina. Niente cookie, niente
   localStorage, nessun identificativo: per questo il sito non ha bisogno del banner. Il server
   somma per giorno (`/prova/sito` in server/cloudflare-worker/prova.js, ramo contrappunto
   dell'app) e i numeri si leggono nel pannello, alla pagina «Prova e questionario».

   Il clic fa comunque il suo lavoro: se il conteggio non parte, nessuno se ne accorge.

   Per riconoscere una campagna, nel link dell'inserzione si può aggiungere `?da=facebook` (o
   instagram, google, youtube); senza, valgono il `fbclid` che Facebook e Instagram aggiungono da
   soli e la pagina di provenienza. */
(function () {
  var SERVER = 'https://license.harmonytutor.it/prova/sito';

  function provenienza() {
    var p = null;
    try { p = new URLSearchParams(window.location.search); } catch (e) {}
    var fonte = p ? String(p.get('da') || p.get('utm_source') || '').toLowerCase() : '';
    if (/^(ig|instagram)/.test(fonte)) return 'instagram';
    if (/^(fb|facebook|meta)/.test(fonte)) return 'facebook';
    if (/^google/.test(fonte)) return 'google';
    if (/^(yt|youtube)/.test(fonte)) return 'youtube';
    if (p && p.get('fbclid')) return 'facebook';
    if (p && (p.get('gclid') || p.get('gbraid') || p.get('wbraid'))) return 'google';
    var host = '';
    try { host = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : ''; } catch (e) {}
    if (!host) return 'diretto';
    var di = function (dominio) { return host === dominio || host.slice(-(dominio.length + 1)) === '.' + dominio; };
    if (di('harmonytutor.it')) return 'sito';
    if (di('facebook.com') || di('fb.com') || di('fb.me') || di('messenger.com')) return 'facebook';
    if (di('instagram.com')) return 'instagram';
    if (di('youtube.com') || di('youtu.be')) return 'youtube';
    if (/(^|\.)google\.[a-z.]+$/.test(host)) return 'google';
    if (di('bing.com') || di('duckduckgo.com') || di('yahoo.com') || di('ecosia.org') || di('qwant.com')
      || di('yandex.ru') || di('yandex.com') || di('baidu.com') || di('search.brave.com') || di('startpage.com')) return 'altro-motore';
    return 'altro-sito';
  }

  var da = provenienza();
  var lingua = String(document.documentElement.getAttribute('lang') || '').slice(0, 2);

  function manda(dati) {
    var corpo = JSON.stringify(dati);
    // text/plain: per il browser è una richiesta «semplice», parte senza chiedere permesso al server.
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(SERVER, new Blob([corpo], { type: 'text/plain' }))) return;
    } catch (e) {}
    try { fetch(SERVER, { method: 'POST', body: corpo, keepalive: true, mode: 'no-cors', headers: { 'Content-Type': 'text/plain' } }); } catch (e) {}
  }

  function clic(ev) {
    if (ev.type === 'auxclick' && ev.button !== 1) return; // il clic con la rotellina apre il link: conta; il destro no
    var el = ev.target && ev.target.closest ? ev.target.closest('[data-conta]') : null;
    if (!el) return;
    var parti = String(el.getAttribute('data-conta') || '').split(/\s+/);
    manda({ evento: parti[0], sistema: parti[1] || '', lingua: el.getAttribute('data-lingua') || lingua, provenienza: da });
  }
  document.addEventListener('click', clic, true);
  document.addEventListener('auxclick', clic, true);
})();
