// Formulaire public : validation puis enregistrement via la fonction sécurisée register_client
$('formInscription').addEventListener('submit', async e => {
  e.preventDefault();
  const err = $('erreur'); err.textContent = '';
  const nom = $('nom').value.trim(), prenom = $('prenom').value.trim();
  const tel = normTel($('telephone').value), email = $('email').value.trim();
  if (!nom || !prenom) return err.textContent = 'Le nom et le prénom sont obligatoires.';
  if (!telValide(tel)) return err.textContent = 'Numéro invalide (8 à 15 chiffres, ex. +221771234567).';
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return err.textContent = "Adresse e-mail invalide.";
  const btn = e.submitter; btn.disabled = true;
  const { data, error } = await db.rpc('register_client',
    { p_nom: nom, p_prenom: prenom, p_telephone: tel, p_email: email, p_service: $('service').value });
  btn.disabled = false;
  if (error) return err.textContent = "Une erreur est survenue. Veuillez réessayer.";
  $('formInscription').classList.add('cache');
  $('confirmation').classList.remove('cache');
  if (!data.nouveau) $('msgConfirm').textContent = 'Vous êtes déjà enregistré(e) chez Salon Daba Plus. Votre fiche existante a été retrouvée, aucun doublon n’a été créé. Merci de votre fidélité !';
});
