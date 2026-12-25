/* =====================================================================
   DAY FRANCE — espace staff
   Connexion, service, planning, actualités, règlement staff.
   Les comptes et les droits sont vérifiés par le serveur (config.js).
   ===================================================================== */
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const net = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const zone = $("#staff"), CLE = "dfr_admin";
  const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
  const ROLES = { fondateur: "Fondateur", cofondateur: "Co-fondateur", staff: "Staff" };
  const CATEGORIES = ["Annonce", "Mise à jour", "Événement", "Nouveauté"];
  const IMAGES = ["facade", "equipe", "mairie", "pick-up", "boite-de-nuit", "parking", "paris"];
  let moi = null, service = { actifs: [], moi: false, log: [] }, planning = [], articles = null, onglet = "service", minuteurToast;
  try { moi = JSON.parse(sessionStorage.getItem(CLE)); } catch {}

  const direction = () => moi && (moi.role === "fondateur" || moi.role === "cofondateur");
  const dire = t => { const b = $("#toast"); b.textContent = t; b.classList.add("vu"); clearTimeout(minuteurToast); minuteurToast = setTimeout(() => b.classList.remove("vu"), 4200); };
  const duree = ms => { const m = Math.max(0, Math.round(ms / 60000)); return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}` : `${m} min`; };
  const heure = t => new Date(t).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

  async function api(chemin, options = {}) {
    let r;
    try { r = await fetch(CONFIG.serveurStaff + chemin, { ...options, headers: { "Content-Type": "application/json", ...(moi ? { Authorization: "Bearer " + moi.token } : {}) } }); }
    catch { throw new Error("Le serveur ne répond pas. Vérifie ta connexion et réessaie."); }
    const d = await r.json().catch(() => ({}));
    if (r.status === 401 && moi) { sortir("Ta session a expiré, reconnecte-toi."); throw new Error("Session expirée."); }
    if (!r.ok) throw new Error(d.error || `Erreur du serveur (code ${r.status}).`);
    return d;
  }
  const envoyer = (chemin, corps) => api(chemin, { method: "POST", body: JSON.stringify(corps) });
  const enlever = (chemin, id) => api(`${chemin}?id=${encodeURIComponent(id)}`, { method: "DELETE" });
  function sortir(message = "") { moi = null; articles = null; planning = []; try { sessionStorage.removeItem(CLE); } catch {} connexion(message); }

  /* --- Connexion --- */
  function connexion(message = "") {
    zone.innerHTML = `<form class="formulaire connexion" id="f-connexion">
      <h2>Connexion</h2><p class="doux">Réservé à l'équipe. Utilise l'identifiant donné par le fondateur.</p>
      <div class="champ"><label for="st-login">Identifiant</label><input id="st-login" name="login" autocomplete="username" autocapitalize="none" spellcheck="false" required></div>
      <div class="champ"><label for="st-mdp">Mot de passe</label><input id="st-mdp" name="password" type="password" autocomplete="current-password" required></div>
      <span class="erreur" role="alert">${net(message)}</span><button class="bouton" type="submit">Se connecter</button></form>`;
    $("#f-connexion").onsubmit = async e => {
      e.preventDefault(); const f = e.target, b = $("button", f); b.disabled = true;
      try {
        moi = await envoyer("/admin/login", { login: f.elements.login.value.trim(), password: f.elements.password.value });
        try { sessionStorage.setItem(CLE, JSON.stringify(moi)); } catch {}
        ouvrir();
      } catch (x) { moi = null; $(".erreur", f).textContent = x.message; b.disabled = false; }
    };
  }

  /* --- Cadre et onglets --- */
  const ONGLETS = { service: ["Service", vueService], actus: ["Actualités", vueActus], reglement: ["Règlement staff", vueReglement], reponses: ["Réponses types", vueReponses] };
  function cadre() {
    zone.innerHTML = `<div class="st-tete"><p><b>${net(moi.name)}</b><span>${net(ROLES[moi.role] || moi.role)}</span></p><button class="bouton verre petit" type="button" id="st-sortir">Se déconnecter</button></div>
      <div class="filtres" id="st-onglets">${Object.entries(ONGLETS).map(([k, [n]]) => `<button type="button" data-onglet="${k}" aria-pressed="${k === onglet}">${n}</button>`).join("")}</div><div id="st-vue"></div>`;
    $("#st-sortir").onclick = () => sortir();
    $("#st-onglets").onclick = e => { const b = e.target.closest("button"); if (!b) return; onglet = b.dataset.onglet; $$("#st-onglets button").forEach(x => x.setAttribute("aria-pressed", x === b)); ONGLETS[onglet][1](); };
    ONGLETS[onglet][1]();
  }
  async function ouvrir() {
    zone.innerHTML = `<p class="doux">Chargement…</p>`;
    try { [planning, service] = await Promise.all([api("/planning"), api("/service")]); cadre(); }
    catch (x) { if (moi) { zone.innerHTML = `<p class="erreur">${net(x.message)}</p><div class="boutons" style="margin-top:18px"><button class="bouton" type="button" id="st-encore">Réessayer</button><button class="bouton verre" type="button" id="st-sortir">Se déconnecter</button></div>`; $("#st-encore").onclick = ouvrir; $("#st-sortir").onclick = () => sortir(); } }
  }
  /* un premier appui demande confirmation, le second supprime */
  function confirmer(b, action) {
    if (b.dataset.sur) return action();
    const avant = b.textContent; b.dataset.sur = 1; b.textContent = "Confirmer ?"; b.classList.add("sur");
    setTimeout(() => { if (b.isConnected) { delete b.dataset.sur; b.textContent = avant; b.classList.remove("sur"); } }, 3500);
  }

  /* --- Service et planning --- */
  function blocService() {
    const z = $("#st-service"); if (!z) return;
    const mien = service.actifs.find(a => a.name === moi.name);
    z.innerHTML = `<div class="st-prise${service.moi ? " actif" : ""}"><p class="etat${service.moi ? "" : " ferme"}">${service.moi ? "En service" : "Hors service"}</p>
        <h2>${service.moi ? (mien ? `Depuis ${duree(Date.now() - mien.since)}` : "Bon service") : "Prêt à commencer ?"}</h2>
        <button class="bouton ${service.moi ? "blanc" : ""}" type="button" id="st-bascule">${service.moi ? "Terminer mon service" : "Prendre mon service"}</button></div>
      <div class="st-liste"><h3>En service maintenant</h3>${service.actifs.length ? `<ul>${service.actifs.map(a => `<li><b>${net(a.name)}</b><span>${duree(Date.now() - a.since)}</span></li>`).join("")}</ul>` : `<p class="doux">Personne pour le moment.</p>`}</div>`;
    $("#st-bascule").onclick = async e => {
      e.target.disabled = true;
      try { service = await envoyer("/service", { action: service.moi ? "off" : "on" }); dire(service.moi ? "Tu es en service" : "Service terminé"); }
      catch (x) { if (moi) dire(x.message); }
      if (moi) { blocService(); blocHistorique(); }
    };
  }
  function blocHistorique() {
    const z = $("#st-histo"); if (!z || !direction()) return;
    const l = (service.log || []).slice(0, 10);
    z.innerHTML = `<h3>Derniers services</h3>${l.length ? `<ul>${l.map(s => `<li><b>${net(s.name)}</b><span>${heure(s.debut)}</span><span>${duree(s.minutes * 60000)}${s.auto ? ", fermé automatiquement" : ""}</span></li>`).join("")}</ul>` : `<p class="doux">Aucun service enregistré.</p>`}`;
  }
  function vueService() {
    $("#st-vue").innerHTML = `<div class="st-duo" id="st-service"></div>
      <div class="st-duo"><div class="st-liste"><h3>À garder en tête</h3><ul class="st-rappels">${RAPPELS_STAFF.map(r => `<li>${net(r)}</li>`).join("")}</ul></div>
      ${direction() ? `<div class="st-liste" id="st-histo"></div>` : `<div class="st-liste"><h3>Un doute ?</h3><p class="doux">Relis le règlement staff ou demande à un responsable avant de décider.</p></div>`}</div>
      <div id="st-planning"></div>`;
    blocService(); blocHistorique(); blocPlanning();
  }
  function blocPlanning(message = "") {
    const z = $("#st-planning"); if (!z) return;
    const auj = JOURS[(new Date().getDay() + 6) % 7];
    z.innerHTML = `<h2>Planning de la semaine</h2><div class="st-semaine">${JOURS.map(j => {
      const l = planning.filter(c => c.jour === j).sort((a, b) => a.debut.localeCompare(b.debut));
      return `<section class="${j === auj ? "auj" : ""}"><h3>${j}${j === auj ? "<small>Aujourd'hui</small>" : ""}</h3>${l.map(c => `<div class="creneau"><b>${net(c.staff)}</b><span>${net(c.debut)} à ${net(c.fin)}</span>${c.note ? `<small>${net(c.note)}</small>` : ""}${direction() ? `<button type="button" class="st-suppr" data-creneau="${net(c.id)}">Retirer</button>` : ""}</div>`).join("") || `<p class="doux">Rien de prévu</p>`}</section>`;
    }).join("")}</div>${direction() ? `<form class="formulaire" id="f-creneau"><h3>Ajouter un créneau</h3><div class="champs">
        <div class="champ"><label for="cr-staff">Membre du staff</label><input id="cr-staff" name="staff" maxlength="40" required></div>
        <div class="champ"><label for="cr-jour">Jour</label><select id="cr-jour" name="jour">${JOURS.map(j => `<option${j === auj ? " selected" : ""}>${j}</option>`).join("")}</select></div>
        <div class="champ"><label for="cr-debut">Début</label><input id="cr-debut" name="debut" type="time" required></div>
        <div class="champ"><label for="cr-fin">Fin</label><input id="cr-fin" name="fin" type="time" required></div>
        <div class="champ plein"><label for="cr-note">Note <span class="aide">Facultatif</span></label><input id="cr-note" name="note" maxlength="80"></div></div>
        <span class="erreur" role="alert">${net(message)}</span><button class="bouton" type="submit" style="margin-top:22px">Ajouter au planning</button></form>` : `<p class="doux">Le planning est modifié par le fondateur.</p>`}`;
    $$("[data-creneau]", z).forEach(b => b.onclick = () => confirmer(b, async () => { try { planning = await enlever("/planning", b.dataset.creneau); blocPlanning(); } catch (x) { if (moi) blocPlanning(x.message); } }));
    const f = $("#f-creneau"); if (f) f.onsubmit = async e => {
      e.preventDefault(); const v = f.elements;
      try { planning = await envoyer("/planning", { jour: v.jour.value, staff: v.staff.value.trim(), debut: v.debut.value, fin: v.fin.value, note: v.note.value.trim() }); blocPlanning(); dire("Créneau ajouté"); }
      catch (x) { if (moi) $(".erreur", f).textContent = x.message; }
    };
  }

  /* --- Actualités --- */
  const versDonnees = (src, max = 1280) => new Promise((ok, ko) => {
    const im = new Image(); im.onerror = () => ko(new Error("Ce fichier n'est pas une image lisible."));
    im.onload = () => {
      for (const [taille, q] of [[max, .82], [1000, .75], [800, .68]]) {
        const k = Math.min(1, taille / Math.max(im.width, im.height)), c = document.createElement("canvas");
        c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        let d = c.toDataURL("image/webp", q); if (!d.startsWith("data:image/webp")) d = c.toDataURL("image/jpeg", q);
        if (d.length <= 470000) return ok(d);
      }
      ko(new Error("Image trop lourde, choisis-en une autre."));
    };
    im.src = src;
  });
  const lireTitre = t => { const m = String(t || "").match(/^\[([^\]]+)\]\s*(.*)$/); return m && CATEGORIES.includes(m[1]) ? [m[1], m[2]] : ["Annonce", String(t || "")]; };
  async function vueActus() {
    const v = $("#st-vue");
    if (!articles) { v.innerHTML = `<p class="doux">Chargement…</p>`; try { articles = await api("/journal"); } catch (x) { if (moi && onglet === "actus") v.innerHTML = `<p class="erreur">${net(x.message)}</p>`; return; } if (onglet !== "actus") return; }
    let image = "images/facade.webp", libre = null;
    v.innerHTML = `<form class="formulaire" id="f-actu"><h2>Publier une actualité</h2><div class="champs">
        <div class="champ"><label for="ac-cat">Catégorie</label><select id="ac-cat" name="cat">${CATEGORIES.map(c => `<option>${c}</option>`).join("")}</select></div>
        <div class="champ"><label for="ac-titre">Titre</label><input id="ac-titre" name="titre" maxlength="64" required></div>
        <div class="champ plein"><label for="ac-texte"><span class="compte" id="ac-compte">0 / 600</span>Texte</label><textarea id="ac-texte" name="texte" maxlength="600" required></textarea></div>
        <div class="champ plein"><span class="st-label" id="ac-img">Image</span><div class="st-images" role="group" aria-labelledby="ac-img">${IMAGES.map((n, i) => `<button type="button" data-image="images/${n}.webp" aria-pressed="${!i}" aria-label="Capture ${i + 1}"><img src="images/${n}.webp" alt=""></button>`).join("")}<label class="st-fichier" for="ac-fichier">Ma photo<input type="file" id="ac-fichier" accept="image/*"></label></div></div></div>
        <span class="erreur" role="alert"></span><button class="bouton" type="submit" style="margin-top:22px">Publier</button></form>
      <h2 class="st-sous">Actualités publiées</h2><div class="st-articles">${articles.map(a => { const [c, t] = lireTitre(a.titre); return `<article>${a.image ? `<img src="${net(a.image)}" alt="" loading="lazy">` : "<span></span>"}<div><b>${net(t)}</b><small>${net(c)}, ${new Date(a.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}${a.auteur ? `, par ${net(a.auteur)}` : ""}</small></div>${direction() ? `<button type="button" class="st-suppr" data-article="${net(a.id)}">Supprimer</button>` : ""}</article>`; }).join("") || `<p class="doux">Rien de publié depuis l'espace staff pour l'instant.</p>`}</div>
      ${direction() ? "" : `<p class="doux">Seul le fondateur peut supprimer une actualité.</p>`}`;
    const f = $("#f-actu"), err = $(".erreur", f);
    const choisir = b => { $$(".st-images button, .st-fichier", f).forEach(x => x.setAttribute("aria-pressed", x === b)); };
    $("#ac-texte").oninput = e => $("#ac-compte").textContent = `${e.target.value.length} / 600`;
    $$("[data-image]", f).forEach(b => b.onclick = () => { image = b.dataset.image; libre = null; choisir(b); });
    $("#ac-fichier").onchange = async e => {
      const fic = e.target.files[0]; if (!fic) return; const url = URL.createObjectURL(fic);
      try { libre = await versDonnees(url); err.textContent = ""; const l = $(".st-fichier", f); l.style.backgroundImage = `url(${libre})`; l.classList.add("pleine"); choisir(l); } catch (x) { err.textContent = x.message; }
      URL.revokeObjectURL(url);
    };
    f.onsubmit = async e => {
      e.preventDefault(); const b = $("[type=submit]", f), titre = f.elements.titre.value.trim(); if (!titre) { err.textContent = "Il manque un titre."; return; }
      b.disabled = true; b.textContent = "Publication…";
      try { articles = await envoyer("/journal", { titre: `[${f.elements.cat.value}] ${titre}`, texte: f.elements.texte.value.trim(), image: libre || await versDonnees(image) }); vueActus(); dire("Actualité publiée"); }
      catch (x) { if (moi) { err.textContent = x.message; b.disabled = false; b.textContent = "Publier"; } }
    };
    $$("[data-article]", v).forEach(b => b.onclick = () => confirmer(b, async () => { try { articles = await enlever("/journal", b.dataset.article); vueActus(); dire("Actualité supprimée"); } catch (x) { if (moi) dire(x.message); } }));
  }

  /* --- Règlement staff et réponses types --- */
  function vueReglement() {
    const ech = REGLEMENT.find(c => c.echelle)?.echelle || [];
    $("#st-vue").innerHTML = `<div class="st-regles">${REGLEMENT_STAFF.map(c => `<section><h2>${net(c.titre)}</h2><ul>${c.regles.map(r => `<li>${net(r)}</li>`).join("")}</ul></section>`).join("")}</div>
      <h2 class="st-sous">Échelle des sanctions</h2><ol class="echelle">${ech.map((e, k) => `<li style="--p:${10 + k * 22}%;--l:${68 + k * 8}%"><b>${net(e.n)}</b><span>${net(e.d)}</span></li>`).join("")}</ol><a class="lien" href="reglement.html">Voir le règlement des joueurs</a>`;
  }
  function vueReponses() {
    $("#st-vue").innerHTML = `<p class="doux" style="margin-bottom:22px">Copie la réponse, puis adapte-la au ticket.</p><div class="st-reponses">${REPONSES_STAFF.map((r, i) => `<section><h3>${net(r.titre)}</h3><p>${net(r.texte)}</p><button class="bouton verre petit" type="button" data-copie="${i}">Copier</button></section>`).join("")}</div>`;
    $$("[data-copie]").forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(REPONSES_STAFF[b.dataset.copie].texte); dire("Réponse copiée"); } catch { getSelection().selectAllChildren(b.previousElementSibling); dire("Texte sélectionné, copie-le"); } });
  }

  setInterval(() => { if (moi && !document.hidden) api("/service").then(s => { service = s; if (onglet === "service") { blocService(); blocHistorique(); } }).catch(() => {}); }, 60000);
  moi?.token ? ouvrir() : connexion();
}
