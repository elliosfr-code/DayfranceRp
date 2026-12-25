/* =====================================================================
   DAY FRANCE — espace staff
   Connexion, service, planning, actualités, règlement staff, comptes.
   Le règlement staff et les réponses types ne sont pas dans les fichiers du
   site : le serveur les envoie seulement après connexion.
   Les comptes et les droits sont vérifiés par le serveur (config.js).
   ===================================================================== */
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const net = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const zone = $("#staff"), CLE = "dfr_admin";
  const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
  const ROLES = { fondateur: "Fondateur", cofondateur: "Co-fondateur", responsable: "Responsable", staff: "Staff", patron: "Patron" };
  const CATEGORIES = ["Annonce", "Mise à jour", "Événement", "Nouveauté"];
  const IMAGES = ["facade", "equipe", "mairie", "pick-up", "boite-de-nuit", "parking", "paris"];
  let moi = null, service = { actifs: [], moi: false, log: [] }, planning = [], articles = null, textes = null, comptes = null, nouveautes = { tickets: 0, candidatures: 0 }, entreprises = null, onglet = "service", minuteurToast;
  try { moi = JSON.parse(sessionStorage.getItem(CLE)); } catch {}

  /* patron.html, ou un compte patron : seulement « Mon entreprise » */
  const espacePatron = () => zone.dataset.espace === "patron" || moi?.role === "patron";
  const depart = () => onglet = espacePatron() ? "patron" : "service";
  const fondateur = () => moi?.role === "fondateur", direction = () => ["fondateur", "cofondateur", "responsable"].includes(moi?.role);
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
  function sortir(message = "") { moi = null; articles = textes = comptes = entreprises = null; planning = []; onglet = "service"; try { sessionStorage.removeItem(CLE); } catch {} connexion(message); }

  /* --- Connexion --- */
  function connexion(message = "") {
    zone.innerHTML = `<form class="formulaire connexion" id="f-connexion">
      <h2>Connexion</h2><p class="doux">${zone.dataset.espace === "patron" ? "Réservé aux patrons." : "Réservé à l'équipe."} Utilise l'identifiant donné par le fondateur.</p>
      <div class="champ"><label for="st-login">Identifiant</label><input id="st-login" name="login" autocomplete="username" autocapitalize="none" spellcheck="false" required></div>
      <div class="champ"><label for="st-mdp">Mot de passe</label><input id="st-mdp" name="password" type="password" autocomplete="current-password" required></div>
      <span class="erreur" role="alert">${net(message)}</span><button class="bouton" type="submit">Se connecter</button></form>`;
    /* le bouton Discord apparaît seulement quand les clés sont réglées dans Cloudflare */
    if (zone.dataset.espace === "patron") fetch(CONFIG.serveurStaff + "/discord/etat").then(r => r.json()).then(d => {
      const f = $("#f-connexion"); if (!d.actif || !f || $("#st-discord")) return;
      $(".champ", f).insertAdjacentHTML("beforebegin", `<a class="bouton" id="st-discord" href="${CONFIG.serveurStaff}/discord/connexion">Se connecter avec Discord</a><p class="doux st-ou">Ou avec un identifiant :</p>`); $("[type=submit]", f).classList.add("verre");
    }).catch(() => {});
    $("#f-connexion").onsubmit = async e => {
      e.preventDefault(); const f = e.target, b = $("button", f); b.disabled = true;
      try {
        moi = await envoyer("/admin/login", { login: f.elements.login.value.trim(), password: f.elements.password.value });
        try { sessionStorage.setItem(CLE, JSON.stringify(moi)); } catch {}
        ouvrir();
      } catch (x) { moi = null; $(".erreur", f).textContent = x.message; b.disabled = false; }
    };
  }

  /* --- Lien à usage unique : le fondateur choisit son identifiant et son mot de passe --- */
  function installation(code) {
    history.replaceState(null, "", location.pathname);
    zone.innerHTML = `<form class="formulaire connexion" id="f-install"><h2>Crée ton accès</h2><p class="doux">Ce lien ne marche qu'une fois. Choisis un mot de passe que tu n'utilises nulle part ailleurs.</p>
      <div class="champ"><label for="in-login">Identifiant</label><input id="in-login" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="20" required></div>
      <div class="champ"><label for="in-mdp">Mot de passe<span class="aide">10 caractères minimum</span></label><input id="in-mdp" type="password" autocomplete="new-password" minlength="10" maxlength="100" required></div>
      <div class="champ"><label for="in-mdp2">Répète le mot de passe</label><input id="in-mdp2" type="password" autocomplete="new-password" maxlength="100" required></div>
      <span class="erreur" role="alert"></span><button class="bouton" type="submit">Créer mon accès</button></form>`;
    $("#f-install").onsubmit = async e => {
      e.preventDefault(); const f = e.target, err = $(".erreur", f), b = $("button", f);
      if ($("#in-mdp").value !== $("#in-mdp2").value) { err.textContent = "Les deux mots de passe sont différents."; return; }
      b.disabled = true;
      try { const r = await envoyer("/installation", { code, login: $("#in-login").value.trim(), password: $("#in-mdp").value }); connexion(); $("#st-login").value = r.login; dire("Accès créé, connecte-toi"); }
      catch (x) { err.textContent = x.message; b.disabled = false; }
    };
  }

  /* --- Cadre et onglets --- */
  const ONGLETS = { service: ["Service", vueService], tickets: ["Tickets", () => vueTickets()], actus: ["Actualités", vueActus], reglement: ["Règlement staff", vueReglement], reponses: ["Réponses types", vueReponses], candidatures: ["Candidatures", () => vueCandidatures()], entreprises: ["Entreprises", () => vueEntreprises()], patron: ["Mon entreprise", () => vuePatron()], comptes: ["Comptes", () => vueComptes()] };
  const RESERVES = ["candidatures", "entreprises", "comptes"]; /* le serveur refuse aussi ces données à tout autre compte que le fondateur */
  const visible = k => espacePatron() ? k === "patron" : k !== "patron" && (!RESERVES.includes(k) || fondateur());
  async function compter() {
    if (espacePatron()) return;
    try { nouveautes = await api("/staff/nouveautes"); } catch { return; }
    for (const k of ["tickets", "candidatures"]) { const b = $(`[data-onglet=${k}]`); if (b) b.innerHTML = ONGLETS[k][0] + (nouveautes[k] ? `<span class="st-nb">${nouveautes[k]}</span>` : ""); }
  }
  function cadre() {
    zone.innerHTML = `<div class="st-tete"><p><b>${net(moi.name)}</b><span>${net(ROLES[moi.role] || moi.role)}</span></p><div class="boutons">${moi.fixe ? "" : `<button class="bouton verre petit" type="button" id="st-mdp-ouvrir">Changer mon mot de passe</button>`}<button class="bouton verre petit" type="button" id="st-sortir">Se déconnecter</button></div></div>
      <div class="filtres" id="st-onglets">${Object.entries(ONGLETS).filter(([k]) => visible(k)).map(([k, [n]]) => `<button type="button" data-onglet="${k}" aria-pressed="${k === onglet}">${n}</button>`).join("")}</div><div id="st-vue"></div>`;
    $("#st-sortir").onclick = () => sortir();
    if (!moi.fixe) $("#st-mdp-ouvrir").onclick = vueMotDePasse;
    $("#st-onglets").onclick = e => { const b = e.target.closest("button"); if (!b) return; onglet = b.dataset.onglet; $$("#st-onglets button").forEach(x => x.setAttribute("aria-pressed", x === b)); ONGLETS[onglet][1](); };
    ONGLETS[onglet][1](); compter();
  }
  async function ouvrir() {
    zone.innerHTML = `<p class="doux">Chargement…</p>`;
    depart(); if (espacePatron()) return cadre();
    try { [planning, service, textes] = await Promise.all([api("/planning"), api("/service"), api("/staff/textes")]); cadre(); }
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
      <div class="st-duo"><div class="st-liste"><h3>À garder en tête</h3><ul class="st-rappels">${textes.rappels.map(r => `<li>${net(r)}</li>`).join("")}</ul></div>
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
        <span class="erreur" role="alert">${net(message)}</span><button class="bouton" type="submit" style="margin-top:22px">Ajouter au planning</button></form>` : `<p class="doux">Le planning est géré par la direction.</p>`}`;
    $$("[data-creneau]", z).forEach(b => b.onclick = () => confirmer(b, async () => { try { planning = await enlever("/planning", b.dataset.creneau); blocPlanning(); } catch (x) { if (moi) blocPlanning(x.message); } }));
    const f = $("#f-creneau"); if (f) f.onsubmit = async e => {
      e.preventDefault(); const v = f.elements;
      try { planning = await envoyer("/planning", { jour: v.jour.value, staff: v.staff.value.trim(), debut: v.debut.value, fin: v.fin.value, note: v.note.value.trim() }); blocPlanning(); dire("Créneau ajouté"); }
      catch (x) { if (moi) $(".erreur", f).textContent = x.message; }
    };
  }

  /* --- Tickets --- */
  const jourHeure = t => new Date(t).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  async function vueTickets(etat = "ouvert") {
    const v = $("#st-vue"); v.innerHTML = `<p class="doux">Chargement…</p>`; let l;
    try { l = await api("/staff/tickets?etat=" + etat); } catch (x) { if (moi && onglet === "tickets") v.innerHTML = `<p class="erreur">${net(x.message)}</p>`; return; }
    if (onglet !== "tickets") return;
    v.innerHTML = `<div class="st-barre"><div class="filtres" style="margin:0"><button type="button" data-etat="ouvert" aria-pressed="${etat === "ouvert"}">Ouverts</button><button type="button" data-etat="ferme" aria-pressed="${etat === "ferme"}">Fermés</button></div></div>
      <div class="st-lignes">${l.map(t => `<button type="button" data-ticket="${t.id}"><span class="st-num">${t.id}</span><span><b>${net(t.objet)}</b><small>${net(t.discord)}, ${jourHeure(t.maj)}${t.pris ? `, suivi par ${net(t.pris)}` : ""}</small></span><span class="st-tags">${t.pour === "fondateur" ? `<i class="plein">Fondateur</i>` : ""}${etat === "ouvert" ? `<i class="${t.attend === "staff" ? "bleu" : ""}">${t.attend === "staff" ? "À traiter" : "Répondu"}</i>` : ""}</span></button>`).join("") || `<p class="doux">${etat === "ouvert" ? "Aucun ticket ouvert." : "Aucun ticket fermé."}</p>`}</div>`;
    $$("[data-etat]", v).forEach(b => b.onclick = () => vueTickets(b.dataset.etat));
    $$("[data-ticket]", v).forEach(b => b.onclick = async () => { try { ouvrirTicket(await api("/staff/ticket?id=" + b.dataset.ticket)); } catch (x) { if (moi) dire(x.message); } });
  }
  function ouvrirTicket(t) {
    const v = $("#st-vue"), ouvert = t.etat === "ouvert";
    v.innerHTML = `<button type="button" class="st-retour">Tous les tickets</button><div class="tk-tete"><div><h2>n° ${t.id}, ${net(t.objet)}</h2><p class="doux">Discord : <b>${net(t.discord)}</b>. ${t.pour === "fondateur" ? "Ticket privé, visible seulement par toi." : t.pris ? `Suivi par ${net(t.pris)}.` : "Personne ne le suit encore."}</p></div><div class="boutons">
        ${ouvert && t.pris !== moi.name ? `<button type="button" class="st-suppr neutre" data-action="prendre">Je m'en occupe</button>` : ""}${ouvert && t.pour === "moderation" ? `<button type="button" class="st-suppr neutre" data-action="transmettre">Passer au fondateur</button>` : ""}<button type="button" class="st-suppr neutre" data-action="${ouvert ? "fermer" : "rouvrir"}">${ouvert ? "Fermer" : "Rouvrir"}</button>${fondateur() ? `<button type="button" class="st-suppr" id="tk-suppr">Supprimer</button>` : ""}</div></div>
      <div class="tk-fil">${t.messages.map(m => `<article class="${m.staff ? "staff" : ""}"><p><b>${net(m.auteur)}${m.staff ? ", " + ["", "staff", "responsable", "co-fondateur", "fondateur"][m.staff] : ""}</b><small>${jourHeure(m.date)}</small></p><div>${net(m.texte)}</div></article>`).join("")}</div>
      ${ouvert ? `<form class="formulaire" id="f-rep"><div class="champ"><label for="rp-type">Partir d'une réponse type</label><select id="rp-type"><option value="">Aucune</option>${textes.reponses.map((x, i) => `<option value="${i}">${net(x.titre)}</option>`).join("")}</select></div><div class="champ" style="margin-top:18px"><label for="rp-texte">Ta réponse</label><textarea id="rp-texte" maxlength="1500" required></textarea></div><span class="erreur" role="alert"></span><button class="bouton" type="submit" style="margin-top:18px">Répondre</button></form>` : ""}`;
    const agir = async corps => { try { const n = await envoyer("/staff/ticket", { id: t.id, ...corps }); compter(); if (n.transmis) { dire("Ticket transmis au fondateur"); vueTickets(); } else ouvrirTicket(n); return true; } catch (x) { if (moi) dire(x.message); } };
    $(".st-retour", v).onclick = () => vueTickets(ouvert ? "ouvert" : "ferme");
    $$("[data-action]", v).forEach(b => b.onclick = () => b.dataset.action === "transmettre" ? confirmer(b, () => agir({ action: "transmettre" })) : agir({ action: b.dataset.action }));
    const s = $("#tk-suppr"); if (s) s.onclick = () => confirmer(s, async () => { try { await enlever("/staff/ticket", t.id); dire("Ticket supprimé"); compter(); vueTickets(ouvert ? "ouvert" : "ferme"); } catch (x) { if (moi) dire(x.message); } });
    if (!ouvert) return;
    $("#rp-type").onchange = e => { if (e.target.value) $("#rp-texte").value = textes.reponses[e.target.value].texte; };
    $("#f-rep").onsubmit = async e => { e.preventDefault(); const b = $("[type=submit]", e.target); b.disabled = true; if (await agir({ action: "repondre", message: $("#rp-texte").value })) dire("Réponse envoyée"); else b.disabled = false; };
  }

  /* --- Candidatures (fondateur) --- */
  const STATUTS = { nouvelle: "Nouvelle", attente: "En attente", acceptee: "Acceptée", refusee: "Refusée" };
  let candidatures = [], tri = "staff";
  async function vueCandidatures(deja, ouverte) {
    const v = $("#st-vue");
    if (!deja) { v.innerHTML = `<p class="doux">Chargement…</p>`; try { candidatures = await api("/staff/candidatures"); } catch (x) { if (moi && onglet === "candidatures") v.innerHTML = `<p class="erreur">${net(x.message)}</p>`; return; } if (onglet !== "candidatures") return; }
    const l = candidatures.filter(c => c.type === tri), n = k => candidatures.filter(c => c.type === k && c.statut === "nouvelle").length, nb = k => n(k) ? `<span class="st-nb">${n(k)}</span>` : "";
    v.innerHTML = `<div class="st-barre"><div class="filtres" style="margin:0"><button type="button" data-tri="staff" aria-pressed="${tri === "staff"}">Staff${nb("staff")}</button><button type="button" data-tri="services" aria-pressed="${tri === "services"}">Services et entreprises${nb("services")}</button></div></div>
      <p class="doux" style="margin-bottom:18px">Visible seulement par toi. Une candidature s'efface toute seule après 90 jours.</p>
      <div class="st-cands">${l.map(c => `<details data-cand="${c.id}"${c.id === ouverte ? " open" : ""}><summary><span><b>${net(c.personnage)}</b><small>${tri === "staff" ? "" : net(c.service) + ", "}${c.age} ans, ${jourHeure(c.cree)}</small></span><span class="st-tags"><i class="${{ nouvelle: "bleu", acceptee: "plein" }[c.statut] || ""}">${STATUTS[c.statut]}</i></span></summary>
        <div class="st-dossier"><p>Discord : <b>${net(c.discord)}</b></p>${c.reponses.map(x => `<h3>${net(x.q)}</h3><p>${net(x.r)}</p>`).join("")}
        <div class="boutons">${Object.entries(STATUTS).filter(([k]) => k !== "nouvelle" && k !== c.statut).map(([k, t]) => `<button type="button" class="st-suppr neutre" data-statut="${k}">${{ attente: "Mettre en attente", acceptee: "Accepter", refusee: "Refuser" }[k]}</button>`).join("")}<button type="button" class="st-suppr" data-effacer>Supprimer</button></div><small>Accepter ou refuser ne prévient pas la personne : écris-lui sur Discord.</small></div></details>`).join("") || `<p class="doux">Aucune candidature pour le moment.</p>`}</div>`;
    $$("[data-tri]", v).forEach(b => b.onclick = () => { tri = b.dataset.tri; vueCandidatures(true); });
    $$("[data-cand]", v).forEach(d => {
      const id = +d.dataset.cand;
      $$("[data-statut]", d).forEach(b => b.onclick = async () => { try { candidatures = await envoyer("/staff/candidatures", { id, statut: b.dataset.statut }); vueCandidatures(true, id); compter(); } catch (x) { if (moi) dire(x.message); } });
      const e = $("[data-effacer]", d); e.onclick = () => confirmer(e, async () => { try { candidatures = await enlever("/staff/candidatures", id); vueCandidatures(true); compter(); dire("Candidature supprimée"); } catch (x) { if (moi) dire(x.message); } });
    });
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
      ${direction() ? "" : `<p class="doux">Seule la direction peut supprimer une actualité.</p>`}`;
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
  const boutonModifier = () => fondateur() ? `<button class="bouton verre petit" type="button" id="st-modifier">Modifier</button>` : "";
  function vueReglement() {
    const ech = REGLEMENT.find(c => c.echelle)?.echelle || [];
    $("#st-vue").innerHTML = `<div class="st-barre"><p class="doux">Visible seulement par le staff connecté.</p>${boutonModifier()}</div><div class="st-regles">${textes.reglement.map(c => `<section><h2>${net(c.titre)}</h2><ul>${c.regles.map(r => `<li>${net(r)}</li>`).join("")}</ul></section>`).join("")}</div>
      <h2 class="st-sous">Échelle des sanctions</h2><ol class="echelle">${ech.map((e, k) => `<li style="--p:${10 + k * 22}%;--l:${68 + k * 8}%"><b>${net(e.n)}</b><span>${net(e.d)}</span></li>`).join("")}</ol><a class="lien" href="reglement.html">Voir le règlement des joueurs</a>`;
    if (fondateur()) $("#st-modifier").onclick = () => editer("reglement");
  }
  function vueReponses() {
    $("#st-vue").innerHTML = `<div class="st-barre"><p class="doux">Copie la réponse, puis adapte-la au ticket.</p>${boutonModifier()}</div><div class="st-reponses">${textes.reponses.map((r, i) => `<section><h3>${net(r.titre)}</h3><p>${net(r.texte)}</p><button class="bouton verre petit" type="button" data-copie="${i}">Copier</button></section>`).join("")}</div>`;
    $$("[data-copie]").forEach(b => b.onclick = () => copier(textes.reponses[b.dataset.copie].texte, b.previousElementSibling, "Réponse copiée"));
    if (fondateur()) $("#st-modifier").onclick = () => editer("reponses");
  }
  async function copier(texte, element, message) {
    try { await navigator.clipboard.writeText(texte); dire(message); } catch { getSelection().selectAllChildren(element); dire("Texte sélectionné, copie-le"); }
  }
  /* modification par le fondateur : une règle par ligne */
  function editer(quoi) {
    const regl = quoi === "reglement", bloc = (t = "", x = "", i = Date.now()) => `<div class="champs st-bloc"><div class="champ plein"><label for="ed-t${i}">Titre</label><input id="ed-t${i}" data-titre maxlength="60" value="${net(t)}"></div><div class="champ plein"><label for="ed-x${i}">${regl ? "Règles (une par ligne)" : "Texte"}</label><textarea id="ed-x${i}" data-texte maxlength="${regl ? 6000 : 1500}">${net(x)}</textarea></div><button type="button" class="st-suppr">Retirer ce bloc</button></div>`;
    $("#st-vue").innerHTML = `<form class="formulaire" id="f-textes"><h2>${regl ? "Modifier le règlement staff" : "Modifier les réponses types"}</h2>
      ${regl ? `<div class="champ" style="margin-top:26px"><label for="ed-rappels">Rappels de la page Service (un par ligne)</label><textarea id="ed-rappels" maxlength="3000">${net(textes.rappels.join("\n"))}</textarea></div>` : ""}
      <div id="ed-blocs">${(regl ? textes.reglement.map((c, i) => bloc(c.titre, c.regles.join("\n"), i)) : textes.reponses.map((c, i) => bloc(c.titre, c.texte, i))).join("")}</div>
      <button class="bouton verre petit" type="button" id="ed-plus" style="margin-top:22px">Ajouter un bloc</button><span class="erreur" role="alert"></span>
      <div class="boutons" style="margin-top:28px"><button class="bouton" type="submit">Enregistrer</button><button class="bouton verre" type="button" id="ed-annuler">Annuler</button></div></form>`;
    const f = $("#f-textes"), retour = () => ONGLETS[onglet][1]();
    $("#ed-plus").onclick = () => { $("#ed-blocs").insertAdjacentHTML("beforeend", bloc()); $("#ed-blocs").lastElementChild.querySelector("input").focus(); };
    $("#ed-blocs").onclick = e => { const b = e.target.closest(".st-suppr"); if (b) confirmer(b, () => b.closest(".st-bloc").remove()); };
    $("#ed-annuler").onclick = retour;
    f.onsubmit = async e => {
      e.preventDefault(); const b = $("[type=submit]", f); b.disabled = true;
      const lignes = t => t.split("\n").map(x => x.trim()).filter(Boolean);
      const blocs = $$(".st-bloc", f).map(z => ({ titre: $("[data-titre]", z).value.trim(), texte: $("[data-texte]", z).value.trim() })).filter(x => x.titre || x.texte);
      if (blocs.some(x => !x.titre || !x.texte)) { $(".erreur", f).textContent = "Chaque bloc a besoin d'un titre et d'un texte."; b.disabled = false; return; }
      const n = { ...textes, ...(regl ? { rappels: lignes($("#ed-rappels").value), reglement: blocs.map(x => ({ titre: x.titre, regles: lignes(x.texte) })) } : { reponses: blocs }) };
      try { textes = await envoyer("/staff/textes", n); retour(); dire("Modifications enregistrées"); } catch (x) { if (moi) { $(".erreur", f).textContent = x.message; b.disabled = false; } }
    };
  }

  /* --- Comptes (fondateur) --- */
  const motDePasse = () => { const a = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789", t = crypto.getRandomValues(new Uint32Array(15)); return [...t].map((n, i) => (i && i % 5 === 0 ? "-" : "") + a[n % a.length]).join(""); };
  async function vueComptes(acces) {
    const v = $("#st-vue");
    if (!comptes) { v.innerHTML = `<p class="doux">Chargement…</p>`; try { comptes = await api("/comptes"); } catch (x) { if (moi && onglet === "comptes") v.innerHTML = `<p class="erreur">${net(x.message)}</p>`; return; } if (onglet !== "comptes") return; }
    v.innerHTML = `${acces?.login ? `<div class="resultat st-acces"><h3>Accès de ${net(acces.name)}</h3><p>Copie ces informations et envoie-les en message privé. Le mot de passe ne sera plus affiché ensuite.</p><pre>${net(accesTexte(acces))}</pre><button class="bouton" type="button" id="cp-copier">Copier</button></div>` : ""}
      <div class="st-comptes">${comptes.map(c => `<article><div><b>${net(c.name)}</b><small>${net(ROLES[c.role] || c.role)}, identifiant : ${net(c.login)}${c.suspendu ? " (suspendu)" : ""}</small></div><div class="boutons">${
        c.login === moi.login ? "" : c.fixe ? `<button type="button" class="st-suppr${c.suspendu ? " neutre" : ""}" data-suspendre="${net(c.login)}">${c.suspendu ? "Réactiver" : "Suspendre"}</button>`
        : `<button type="button" class="st-suppr neutre" data-mdp="${net(c.login)}">Nouveau mot de passe</button><button type="button" class="st-suppr" data-compte="${net(c.login)}">Supprimer</button>`}</div></article>`).join("")}</div>
      <form class="formulaire" id="f-compte" style="margin-top:32px"><h2>Créer un compte</h2><p class="doux" style="margin-top:8px">Le mot de passe est créé tout seul. La personne pourra le changer après sa première connexion.</p><div class="champs">
        <div class="champ"><label for="cp-nom">Pseudo</label><input id="cp-nom" name="nom" maxlength="30" autocomplete="off" required></div>
        <div class="champ"><label for="cp-login">Identifiant</label><input id="cp-login" name="login" maxlength="20" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="sans accent ni espace" required></div>
        <div class="champ plein"><label for="cp-role">Rôle</label><select id="cp-role" name="role"><option value="staff">Staff : service et actualités</option><option value="responsable">Responsable : gère aussi le planning et les suppressions</option></select></div></div>
        <span class="erreur" role="alert"></span><button class="bouton" type="submit" style="margin-top:22px">Créer le compte</button></form>`;
    if (acces?.login) $("#cp-copier").onclick = () => copier(accesTexte(acces), $(".st-acces pre"), "Accès copié");
    const nom = $("#cp-nom"), log = $("#cp-login"); let libre = true;
    nom.oninput = () => { if (libre) log.value = nom.value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/\s+/g, ".").replace(/[^a-z0-9._-]/g, "").slice(0, 20); };
    log.oninput = () => { libre = !log.value; };
    const agir = async (corps, acces) => { try { comptes = await envoyer("/comptes", corps); vueComptes(acces); if (acces) scrollTo({ top: $(".st-tete").getBoundingClientRect().top + scrollY - 100 }); return true; } catch (x) { if (moi) { const e = $("#f-compte .erreur"); corps.action === "creer" ? e.textContent = x.message : dire(x.message); } } };
    $("#f-compte").onsubmit = async e => { e.preventDefault(); const b = $("[type=submit]", e.target); b.disabled = true; const password = motDePasse(), c = { login: log.value.trim().toLowerCase(), name: nom.value.trim(), role: $("#cp-role").value }; if (!await agir({ action: "creer", ...c, password }, { ...c, password })) b.disabled = false; };
    $$("[data-mdp]", v).forEach(b => b.onclick = () => confirmer(b, () => { const c = comptes.find(x => x.login === b.dataset.mdp), password = motDePasse(); agir({ action: "nouveau-mdp", login: c.login, password }, { ...c, password }); }));
    $$("[data-suspendre]", v).forEach(b => b.onclick = () => { const c = comptes.find(x => x.login === b.dataset.suspendre); c.suspendu ? agir({ action: "reactiver", login: c.login }) : confirmer(b, () => agir({ action: "suspendre", login: c.login })); });
    $$("[data-compte]", v).forEach(b => b.onclick = () => confirmer(b, async () => { try { comptes = await enlever("/comptes", b.dataset.compte); vueComptes(); dire("Compte supprimé"); } catch (x) { if (moi) dire(x.message); } }));
  }
  const accesTexte = a => `Espace ${a.role === "patron" ? "patron" : "staff"} DAY FRANCE\n${new URL(a.role === "patron" ? "patron.html" : "staff.html", location.href.split(/[?#]/)[0])}\nIdentifiant : ${a.login}\nMot de passe : ${a.password}`;

  /* --- Entreprises --- */
  const logoEnt = e => `<span class="ent-logo">${e.logo ? `<img src="${CONFIG.serveurStaff}/entreprises/logo?id=${encodeURIComponent(e.id)}&amp;v=${e.maj}" alt="" loading="lazy">` : `<b aria-hidden="true">${net(e.nom[0].toUpperCase())}</b>`}</span>`;
  const bascules = e => `<div class="bascules"><button type="button" role="switch" aria-checked="${e.ouverte}" data-ent="${net(e.id)}" data-champ="ouverte"><span>Entreprise<b>${e.ouverte ? "Ouverte" : "Fermée"}</b></span><i></i></button><button type="button" role="switch" aria-checked="${e.recrute}" data-ent="${net(e.id)}" data-champ="recrute"><span>Recrutement<b>${e.recrute ? "Ouvert" : "Fermé"}</b></span><i></i></button></div>`;
  function brancherBascules(liste, v) {
    $$("[data-champ]", v).forEach(b => b.onclick = async () => {
      const e = liste.find(x => x.id === b.dataset.ent), k = b.dataset.champ; b.disabled = true;
      try {
        const n = await envoyer("/espace-patron", { id: e.id, [k]: !e[k] }); e.ouverte = n.ouverte; e.recrute = n.recrute;
        b.setAttribute("aria-checked", e[k]); $("b", b).textContent = k === "ouverte" ? (e[k] ? "Ouverte" : "Fermée") : (e[k] ? "Ouvert" : "Fermé");
        dire(k === "ouverte" ? `${e.nom} est ${e[k] ? "ouverte" : "fermée"}` : `Recrutement ${e[k] ? "ouvert" : "fermé"} pour ${e.nom}`);
      } catch (x) { if (moi) dire(x.message); }
      b.disabled = false;
    });
  }
  async function vuePatron() {
    const v = $("#st-vue"); v.innerHTML = `<p class="doux">Chargement…</p>`; let l;
    try { l = await api("/espace-patron"); } catch (x) { if (moi && onglet === "patron") v.innerHTML = `<p class="erreur">${net(x.message)}</p>`; return; }
    if (onglet !== "patron") return;
    v.innerHTML = l.map(e => `<section class="st-ent grand"><div class="ent-tete">${logoEnt(e)}<div><h2>${net(e.nom)}</h2><p class="doux">${net(e.secteur)}</p></div></div>${bascules(e)}</section>`).join("") + (l.length ? `<p class="doux">Le changement s'affiche tout de suite sur la page <a class="lien" href="entreprises.html">Entreprises</a>. Pense à fermer quand tu quittes le jeu.</p>` : `<p>Aucune entreprise n'est reliée à ton compte. Préviens le fondateur.</p>`);
    brancherBascules(l, v);
  }
  async function vueEntreprises(acces) {
    const v = $("#st-vue");
    if (!entreprises) { v.innerHTML = `<p class="doux">Chargement…</p>`; try { [entreprises, comptes] = await Promise.all([api("/entreprises?full=1"), api("/comptes")]); } catch (x) { if (moi && onglet === "entreprises") v.innerHTML = `<p class="erreur">${net(x.message)}</p>`; return; } if (onglet !== "entreprises") return; }
    v.innerHTML = `${acces?.login ? `<div class="resultat st-acces"><h3>Accès de ${net(acces.name)}</h3><p>Copie ces informations et envoie-les au patron en message privé. Le mot de passe ne sera plus affiché ensuite.</p><pre>${net(accesTexte(acces))}</pre><button class="bouton" type="button" id="en-copier">Copier</button></div>` : ""}
      <div class="st-barre"><p class="doux">${entreprises.length} entreprise${entreprises.length > 1 ? "s" : ""}. Toi seul peux en créer, les modifier ou les supprimer.</p><button class="bouton petit" type="button" id="en-creer">Créer une entreprise</button></div>
      ${entreprises.map(e => `<section class="st-ent"><div class="ent-tete">${logoEnt(e)}<div><h3>${net(e.nom)}</h3><p class="doux">${e.patron ? `Patron : ${net(e.patron)}` : "Pas de patron"}${e.discord ? `, Discord : ${net(e.discord)}${e.relie ? "" : " (pas encore connecté)"}` : e.patron && !e.compte ? ", sans accès" : ""}</p></div></div>${bascules(e)}<button type="button" class="st-suppr neutre" data-modifier="${net(e.id)}">Modifier</button></section>`).join("")}`;
    if (acces?.login) { $("#en-copier").onclick = () => copier(accesTexte(acces), $(".st-acces pre"), "Accès copié"); scrollTo({ top: $(".st-tete").getBoundingClientRect().top + scrollY - 100 }); }
    $("#en-creer").onclick = () => editerEntreprise({});
    $$("[data-modifier]", v).forEach(b => b.onclick = () => editerEntreprise(entreprises.find(e => e.id === b.dataset.modifier)));
    brancherBascules(entreprises, v);
  }
  /* le logo est réduit avant l'envoi, la transparence est gardée */
  const versLogo = fichier => new Promise((ok, ko) => {
    const im = new Image(), url = URL.createObjectURL(fichier); im.onerror = () => { URL.revokeObjectURL(url); ko(new Error("Ce fichier n'est pas une image lisible.")); };
    im.onload = () => {
      URL.revokeObjectURL(url);
      for (const taille of [256, 192, 128]) {
        const l = im.width || taille, h = im.height || taille, k = Math.min(1, taille / Math.max(l, h)), c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(l * k)); c.height = Math.max(1, Math.round(h * k)); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        const d = c.toDataURL("image/webp", .88); if (d.length <= 145000) return ok(d);
      }
      ko(new Error("Image trop lourde, choisis-en une autre."));
    };
    im.src = url;
  });
  function editerEntreprise(e) {
    const v = $("#st-vue"); let logo;
    v.innerHTML = `<button type="button" class="st-retour">Toutes les entreprises</button><form class="formulaire" id="f-ent" style="margin-top:14px"><h2>${e.id ? `Modifier ${net(e.nom)}` : "Créer une entreprise"}</h2><div class="champs">
        <div class="champ"><label for="en-nom">Nom</label><input id="en-nom" maxlength="60" autocomplete="off" value="${net(e.nom)}" required></div>
        <div class="champ"><label for="en-secteur">Activité</label><input id="en-secteur" maxlength="40" autocomplete="off" placeholder="Garage, restaurant, transport…" value="${net(e.secteur)}"></div>
        <div class="champ plein"><span class="st-label">Logo</span><div class="en-logo"><span id="en-apercu">${logoEnt(e.id ? e : { nom: "?" })}</span><label class="bouton verre petit" for="en-fichier">Choisir une image<input type="file" id="en-fichier" accept="image/*"></label>${e.logo ? `<button type="button" class="st-suppr" id="en-sans">Retirer le logo</button>` : ""}</div></div>
        <div class="champ plein"><label for="en-bio">Description</label><textarea id="en-bio" maxlength="600">${net(e.bio)}</textarea></div>
        <div class="champ"><label for="en-patron">Patron<span class="aide">Le nom affiché sur le site. Vide si personne.</span></label><input id="en-patron" maxlength="30" autocomplete="off" value="${net(e.patron)}"></div>
        <div class="champ"><label for="en-discord">Discord du patron<span class="aide">Son nom d'utilisateur, pour se connecter sans mot de passe.</span></label><input id="en-discord" maxlength="33" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="jean.dupont" value="${net(e.discord)}"></div>
        <div class="champ plein"><label for="en-compte">Accès avec un mot de passe<span class="aide">Seulement s'il n'utilise pas Discord.</span></label><select id="en-compte"><option value="">Aucun accès</option><option value="+">Créer un nouvel accès</option>${comptes.map(c => `<option value="${net(c.login)}"${c.login === e.compte ? " selected" : ""}>${net(c.name)} (${net((ROLES[c.role] || c.role).toLowerCase())})</option>`).join("")}</select></div>
        <div class="champ plein"><label class="case" for="en-reprendre"><input type="checkbox" id="en-reprendre"${e.reprendre ? " checked" : ""}><span>Afficher « Place libre » : l'entreprise cherche un patron</span></label></div></div>
        <span class="erreur" role="alert"></span><div class="boutons" style="margin-top:22px"><button class="bouton" type="submit">${e.id ? "Enregistrer" : "Créer l'entreprise"}</button>${e.id ? `<button type="button" class="st-suppr" id="en-suppr">Supprimer l'entreprise</button>` : ""}</div></form>`;
    scrollTo({ top: v.getBoundingClientRect().top + scrollY - 100 });
    const f = $("#f-ent"), err = $(":scope > .erreur", f), patron = $("#en-patron"), cpt = $("#en-compte");
    $(".st-retour", v).onclick = () => vueEntreprises();
    patron.oninput = () => { if (patron.value.trim()) $("#en-reprendre").checked = false; };
    $("#en-fichier").onchange = async x => { const fic = x.target.files[0]; if (!fic) return; try { logo = await versLogo(fic); $("#en-apercu").innerHTML = `<span class="ent-logo"><img src="${logo}" alt=""></span>`; err.textContent = ""; } catch (m) { err.textContent = m.message; } };
    if (e.logo) $("#en-sans").onclick = x => { logo = ""; $("#en-apercu").innerHTML = logoEnt({ nom: e.nom }); x.target.remove(); };
    if (e.id) { const b = $("#en-suppr"); b.onclick = () => confirmer(b, async () => { try { entreprises = await enlever("/entreprises", e.id); vueEntreprises(); dire("Entreprise supprimée"); } catch (x) { if (moi) dire(x.message); } }); }
    f.onsubmit = async x => {
      x.preventDefault(); const b = $("[type=submit]", f), nomPatron = patron.value.trim(); let acces = null; err.textContent = "";
      if (cpt.value === "+" && nomPatron.length < 2) { err.textContent = "Écris le nom du patron pour créer son accès."; patron.focus(); return; }
      b.disabled = true;
      try {
        if (cpt.value === "+") {
          const base = (nomPatron.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, ".").replace(/[^a-z0-9._-]/g, "") || "patron").slice(0, 17).padEnd(3, "0");
          let login = base, i = 2; while (comptes.some(c => c.login === login)) login = base + i++;
          acces = { login, name: nomPatron, role: "patron", password: motDePasse() }; comptes = await envoyer("/comptes", { action: "creer", ...acces });
          cpt.insertAdjacentHTML("beforeend", `<option value="${net(login)}">${net(nomPatron)} (patron)</option>`); cpt.value = login; f.acces = acces;
        }
        entreprises = await envoyer("/entreprises", { id: e.id, nom: $("#en-nom").value, secteur: $("#en-secteur").value, bio: $("#en-bio").value, patron: nomPatron, compte: cpt.value, discord: $("#en-discord").value, reprendre: $("#en-reprendre").checked, ...(logo === undefined ? {} : { logo }) });
        vueEntreprises(f.acces); dire(e.id ? "Modifications enregistrées" : "Entreprise créée");
      } catch (m) { if (moi) { err.textContent = m.message; b.disabled = false; } }
    };
  }

  /* --- Changer son mot de passe --- */
  function vueMotDePasse() {
    $$("#st-onglets button").forEach(x => x.setAttribute("aria-pressed", "false")); onglet = "mdp";
    $("#st-vue").innerHTML = `<form class="formulaire connexion" id="f-mdp"><h2>Changer mon mot de passe</h2>
      <div class="champ"><label for="mp-ancien">Mot de passe actuel</label><input id="mp-ancien" type="password" autocomplete="current-password" required></div>
      <div class="champ"><label for="mp-nouveau">Nouveau mot de passe<span class="aide">10 caractères minimum</span></label><input id="mp-nouveau" type="password" autocomplete="new-password" minlength="10" maxlength="100" required></div>
      <span class="erreur" role="alert"></span><button class="bouton" type="submit">Changer</button></form>`;
    $("#f-mdp").onsubmit = async e => { e.preventDefault(); const b = $("button", e.target); b.disabled = true; try { await envoyer("/mon-mot-de-passe", { ancien: $("#mp-ancien").value, nouveau: $("#mp-nouveau").value }); sortir("Mot de passe changé. Reconnecte-toi avec le nouveau."); } catch (x) { if (moi) { $(".erreur", e.target).textContent = x.message; b.disabled = false; } } };
  }

  setInterval(() => { if (moi && !document.hidden && !espacePatron()) api("/service").then(s => { service = s; if (onglet === "service") { blocService(); blocHistorique(); } compter(); }).catch(() => {}); }, 60000);
  /* retour de Discord : la clé de connexion est dans l'adresse, on la retire tout de suite */
  const retour = location.hash.match(/^#discord-(ok\.)?([\w.-]+)$/); let motDiscord = "";
  if (retour) {
    history.replaceState(null, "", location.pathname);
    if (retour[1]) try {
      const p = JSON.parse(decodeURIComponent(escape(atob(retour[2].split(".")[0].replace(/-/g, "+").replace(/_/g, "/")))));
      moi = { token: retour[2], login: p.login, name: p.name, role: p.role, fixe: true }; try { sessionStorage.setItem(CLE, JSON.stringify(moi)); } catch {}
    } catch { moi = null; motDiscord = "La connexion avec Discord n'a pas marché, réessaie."; }
    else { moi = null; motDiscord = { inconnu: "Ton compte Discord n'est relié à aucune entreprise. Demande au fondateur d'ajouter ton nom d'utilisateur.", annule: "Connexion annulée. Réessaie quand tu veux." }[retour[2]] || "La connexion avec Discord n'a pas marché, réessaie."; }
  }
  const lien = location.hash.match(/^#installation-([\w-]{20,})$/);
  if (lien) { moi = null; installation(lien[1]); }
  else moi?.token && moi.login ? ouvrir() : (moi = null, connexion(motDiscord));
}
