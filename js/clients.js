// Gestion des clients : liste, recherche, filtre par date, tri, pagination, ajout, modification, suppression
const PAR = 10, vue = new URLSearchParams(location.search).get('vue');
let page = 0, total = 0, lignes = {}, modeActuel = '';
const titres = { nouveaux: 'Nouveaux clients (7 derniers jours)', historique: 'Historique des inscriptions' };
$('titre').textContent = titres[vue] || 'Gestion des clients';

function requete() {
  let q = db.from('clients').select('*', { count: 'exact' });
  const t = $('recherche').value.trim().replace(/[,()%*]/g, '');
  if (t) q = q.or(`nom.ilike.%${t}%,prenom.ilike.%${t}%,telephone.ilike.%${t}%`);
  let d1 = $('du').value;
  if (vue === 'nouveaux' && !d1) d1 = new Date(Date.now() - 7*864e5).toISOString().slice(0, 10);
  if (d1) q = q.gte('date_inscription', d1 + 'T00:00:00');
  return q.order('date_inscription', { ascending: $('tri').value === 'asc' }).range(page*PAR, page*PAR + PAR - 1);
}
async function charger() {
  const { data, error, count } = await requete();
  if (error) { $('corps').innerHTML = `<tr><td colspan="8">Erreur : ${esc(error.message)}<br>Exécutez database/reparation.sql dans Supabase (voir README).</td></tr>`; console.error(error); return; }
  total = count; lignes = {};
  $('corps').innerHTML = data.length ? data.map(c => { lignes[c.id] = c; return `<tr>
    <td title="${c.id}">${c.id.slice(0, 8)}</td><td>${esc(c.nom)}</td><td>${esc(c.prenom)}</td><td>${esc(c.telephone)}</td>
    <td>${esc(c.email) || '-'}</td><td>${esc(c.service) || '-'}</td><td>${fmtDate(c.date_inscription)}</td>
    <td class="actions"><button class="btn petit sec" data-a="voir" data-id="${c.id}">Voir</button>
    <button class="btn petit sec" data-a="modifier" data-id="${c.id}">Modifier</button>
    <button class="btn petit danger" data-a="supprimer" data-id="${c.id}">Supprimer</button></td></tr>`; }).join('')
    : '<tr><td colspan="8">Aucun client trouvé.</td></tr>';
  const pages = Math.max(1, Math.ceil(total / PAR));
  $('info').textContent = `Page ${page + 1} / ${pages} · ${total} client(s)`;
  $('prec').disabled = page === 0; $('suiv').disabled = page + 1 >= pages;
}
function ouvrir(mode, c = {}) {
  modeActuel = mode;
  $('modeTitre').textContent = { voir: 'Fiche client', modifier: 'Modifier le client', ajouter: 'Nouveau client' }[mode];
  $('cId').value = c.id || ''; $('cNom').value = c.nom || ''; $('cPrenom').value = c.prenom || '';
  $('cTel').value = c.telephone || ''; $('cEmail').value = c.email || ''; $('cService').value = c.service || '';
  $('cNotes').value = c.notes || '';
  // Date d'inscription : vide pour un nouveau client (= aujourd'hui), sinon la date enregistrée
  $('cDate').max = new Date().toISOString().slice(0, 10);
  $('cDate').value = c.date_inscription ? c.date_inscription.slice(0, 10) : '';
  // En mode « Voir », les informations sont verrouillées mais la note reste modifiable
  document.querySelectorAll('#formClient input').forEach(i => i.disabled = mode === 'voir');
  $('cEnreg').textContent = mode === 'voir' ? 'Enregistrer la note' : 'Enregistrer';
  $('cErr').textContent = '';
  $('modale').showModal();
}
$('corps').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const c = lignes[b.dataset.id];
  if (b.dataset.a === 'supprimer') {
    if (!confirm(`Supprimer définitivement ${c.prenom} ${c.nom} ?`)) return;
    const { error } = await db.from('clients').delete().eq('id', c.id);
    if (error) return alert('Suppression impossible.');
    if (page > 0 && Object.keys(lignes).length === 1) page--;
    charger();
  } else ouvrir(b.dataset.a, c);
});
$('formClient').addEventListener('submit', async e => {
  e.preventDefault();
  const notes = $('cNotes').value.trim() || null;
  if (modeActuel === 'voir') {   // enregistre uniquement la note
    const { error } = await db.from('clients').update({ notes }).eq('id', $('cId').value);
    if (error) return $('cErr').textContent = "La note n'a pas pu être enregistrée.";
    $('modale').close(); charger(); return;
  }
  const tel = normTel($('cTel').value), email = $('cEmail').value.trim();
  if (!$('cNom').value.trim() || !$('cPrenom').value.trim()) return $('cErr').textContent = 'Nom et prénom obligatoires.';
  if (!telValide(tel)) return $('cErr').textContent = 'Numéro de téléphone invalide.';
  const d = $('cDate').value;
  if (d > new Date().toISOString().slice(0, 10)) return $('cErr').textContent = 'La date ne peut pas être dans le futur.';
  const f = { nom: $('cNom').value.trim(), prenom: $('cPrenom').value.trim(), telephone: tel, email: email || null, service: $('cService').value.trim() || null, notes };
  const id = $('cId').value;
  // Date choisie (ancien client du cahier) : enregistrée à midi ; si vide, la base met la date du jour
  if (d && (!id || d !== lignes[id].date_inscription.slice(0, 10))) f.date_inscription = d + 'T12:00:00';
  const { error } = id ? await db.from('clients').update(f).eq('id', id) : await db.from('clients').insert(f);
  if (error) return $('cErr').textContent = error.code === '23505' ? 'Ce numéro existe déjà.' : "Enregistrement impossible (vérifiez les champs).";
  $('modale').close(); charger();
});
$('annuler').onclick = () => $('modale').close();
$('ajouter').onclick = () => ouvrir('ajouter');
$('prec').onclick = () => { page--; charger(); };
$('suiv').onclick = () => { page++; charger(); };
let minuterie;
$('recherche').addEventListener('input', () => { clearTimeout(minuterie); minuterie = setTimeout(() => { page = 0; charger(); }, 300); });
['du', 'tri'].forEach(i => $(i).addEventListener('change', () => { page = 0; charger(); }));
(async () => { if (await exigerAdmin()) { afficherMenu(); charger(); } })();
