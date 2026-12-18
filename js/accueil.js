// Icônes des réseaux : un lien cliquable par réseau renseigné dans js/salon.js
const reseaux = [['whatsapp', 'WhatsApp', SALON.whatsapp], ['instagram', 'Instagram', SALON.instagram], ['tiktok', 'TikTok', SALON.tiktok]];
$('reseaux').innerHTML = reseaux.filter(r => r[2]).map(([icone, nom, url]) =>
  `<a class="ico" href="${esc(url)}" target="_blank" rel="noopener" aria-label="${nom}" title="${nom}"><i class="fa-brands fa-${icone}"></i></a>`).join('');

// Badge « Ouvert / Fermé » selon l'heure de Dakar (fermé le lundi, 09h30 à 20h20)
(function () {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Dakar', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
  const g = t => p.find(x => x.type === t).value;
  const min = (+g('hour') % 24) * 60 + +g('minute');
  const ouvert = g('weekday') !== 'Mon' && min >= 570 && min < 1220;
  const b = $('badge'); b.textContent = ouvert ? 'Ouvert maintenant' : 'Actuellement fermé';
  b.className = 'badge ' + (ouvert ? 'on' : 'off');
})();
