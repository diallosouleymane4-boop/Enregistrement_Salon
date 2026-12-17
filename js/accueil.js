// Réseaux sociaux : lien cliquable si l'adresse est renseignée dans js/salon.js, sinon simple texte
const reseaux = [['Instagram', SALON.instagram], ['TikTok', SALON.tiktok]];
$('reseaux').innerHTML = reseaux.map(([n, u]) => u
  ? `<a href="${esc(u)}" target="_blank" rel="noopener">${n} : Daba Plus lounge spa</a>`
  : `<span>${n} : Daba Plus lounge spa</span>`).join('');

// Badge « Ouvert / Fermé » selon l'heure de Dakar (fermé le lundi, 09h30 à 20h20)
(function () {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Dakar', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
  const g = t => p.find(x => x.type === t).value;
  const min = (+g('hour') % 24) * 60 + +g('minute');
  const ouvert = g('weekday') !== 'Mon' && min >= 570 && min < 1220;
  const b = $('badge'); b.textContent = ouvert ? 'Ouvert maintenant' : 'Actuellement fermé';
  b.className = 'badge ' + (ouvert ? 'on' : 'off');
})();
