/* I VIDEO DI YOUTUBE SI CARICANO AL CLIC (14/12/2026).
   Un riquadro di YouTube incorporato contatta Google appena la pagina si apre, anche se nessuno
   guarda il video; l'informativa dice che YouTube entra in gioco «quando avvii un video». Così la
   pagina mostra solo l'anteprima, ospitata qui (img/video/), e al clic mette al suo posto il
   riquadro di youtube-nocookie.com (la modalità «privacy avanzata»), che parte da solo.
   Pesa anche meno: tre riquadri di YouTube scaricano un paio di megabyte prima di ogni clic.
   Senza JavaScript, o con Cmd/Ctrl-clic, il link apre il video su YouTube. */
(function () {
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var facciata = e.target && e.target.closest ? e.target.closest('a.video-facciata') : null;
    if (!facciata) return;
    var id = facciata.getAttribute('data-video') || '';
    if (!/^[\w-]{6,20}$/.test(id)) return;
    e.preventDefault();
    var parametri = facciata.getAttribute('data-parametri');
    var riquadro = document.createElement('iframe');
    riquadro.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1' + (parametri ? '&' + parametri : '');
    riquadro.title = facciata.getAttribute('data-titolo') || '';
    riquadro.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    riquadro.allowFullscreen = true;
    riquadro.setAttribute('style', 'position:absolute; top:0; left:0; width:100%; height:100%; border:0;');
    facciata.parentNode.replaceChild(riquadro, facciata);
    riquadro.focus();
  });
})();
