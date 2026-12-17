// Statistiques calculées en direct depuis la base
(async () => {
  if (!await exigerAdmin()) return;
  afficherMenu();
  const compter = async depuis => {
    let q = db.from('clients').select('*', { count: 'exact', head: true });
    if (depuis) q = q.gte('date_inscription', depuis.toISOString());
    const r = await q; if (r.error) { console.error(r.error); return 'Erreur'; } return r.count ?? 0;
  };
  const jour = new Date(); jour.setHours(0,0,0,0);
  const mois = new Date(jour.getFullYear(), jour.getMonth(), 1);
  const semaine = new Date(Date.now() - 7*864e5);
  $('sTotal').textContent = await compter();
  $('sNouveaux').textContent = await compter(semaine);
  $('sJour').textContent = await compter(jour);
  $('sMois').textContent = await compter(mois);
})();
// Paramètres : changer le mot de passe
$('formMdp').addEventListener('submit', async e => {
  e.preventDefault();
  const m = $('nouveauMdp').value, r = $('retourMdp');
  if (m.length < 8) { r.className = 'erreur'; return r.textContent = '8 caractères minimum.'; }
  const { error } = await db.auth.updateUser({ password: m });
  r.className = error ? 'erreur' : 'erreur ok';
  r.textContent = error ? 'Échec de la modification.' : 'Mot de passe modifié.';
  if (!error) e.target.reset();
});
