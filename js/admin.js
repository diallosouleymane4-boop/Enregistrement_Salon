// Connexion administrateur (Supabase Auth)
db.auth.getSession().then(({data}) => { if (data.session) location.href = 'dashboard.html'; });
$('voir').onclick = () => { const m = $('mdp'); m.type = m.type === 'password' ? 'text' : 'password'; $('voir').textContent = m.type === 'password' ? 'Afficher' : 'Masquer'; };
$('formLogin').addEventListener('submit', async e => {
  e.preventDefault(); $('erreur').textContent = '';
  const { error } = await db.auth.signInWithPassword({ email: $('email').value.trim(), password: $('mdp').value });
  if (error) return $('erreur').textContent = 'Identifiants incorrects.';
  location.href = 'dashboard.html';
});
