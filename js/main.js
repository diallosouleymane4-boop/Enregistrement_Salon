// Fonctions partagées
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtDate = d => new Date(d).toLocaleString('fr-FR', {dateStyle:'short', timeStyle:'short'});
const normTel = t => t.replace(/[\s.\-()]/g, '');
const telValide = t => /^\+?[0-9]{8,15}$/.test(t);

// Protège les pages admin : sans session, retour à la connexion
async function exigerAdmin() {
  const { data } = await db.auth.getSession();
  if (!data.session) { location.href = 'admin.html'; return false; }
  return true;
}
async function deconnexion() { await db.auth.signOut(); location.href = 'admin.html'; }

// Menu latéral de l'espace admin
function afficherMenu() {
  const nav = $('nav'); if (!nav) return;
  const p = location.pathname.split('/').pop(), v = new URLSearchParams(location.search).get('vue');
  const liens = [['dashboard.html','Tableau de bord',p==='dashboard.html'&&!location.hash],
   ['clients.html','Gestion des clients',p==='clients.html'&&!v],
   ['clients.html?vue=nouveaux','Nouveaux clients',v==='nouveaux'],
   ['clients.html?vue=historique','Historique des inscriptions',v==='historique'],
   ['dashboard.html#parametres','Paramètres',location.hash==='#parametres']];
  nav.innerHTML = '<div class="logo">SALON DABA PLUS</div>' +
    liens.map(([h,t,a]) => `<a href="${h}" class="${a?'actif':''}">${t}</a>`).join('') +
    '<a href="index.html">Espace client</a><a href="#" id="btnDeco">Déconnexion</a>';
  $('btnDeco').onclick = e => { e.preventDefault(); deconnexion(); };
}
