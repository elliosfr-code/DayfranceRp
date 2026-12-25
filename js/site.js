/* =====================================================================
   DAY FRANCE — fonctionnement du site
   Rien à modifier ici : les réglages sont dans config.js,
   les textes dans contenu.js.
   ===================================================================== */
{
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const net = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const dateFr = d => new Date(d + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const memoire = {
    lire(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
    ecrire(k, v) { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch {} }
  };

  /* --- Message bref en bas d'écran --- */
  const toast = $("#toast"); let minuteur;
  function dire(texte) { toast.textContent = texte; toast.classList.add("vu"); clearTimeout(minuteur); minuteur = setTimeout(() => toast.classList.remove("vu"), 4200); }

  /* --- Connexion avec Discord : la clé arrive dans l'adresse au retour de Discord, on la range et on nettoie l'adresse --- */
  const CLE_JOUEUR = "dfr_joueur";
  const joueur = () => { const j = memoire.lire(CLE_JOUEUR); if (j && j.exp * 1000 > Date.now()) return j; if (j) memoire.ecrire(CLE_JOUEUR, null); return null; };
  const retourDiscord = location.hash.match(/^#discord-(ok\.)?([\w.-]+)$/); let motDiscord = "", vientDeDiscord = false;
  if (retourDiscord) {
    history.replaceState(null, "", location.pathname + location.search);
    motDiscord = "La connexion avec Discord n'a pas marché, réessaie.";
    if (retourDiscord[1]) try { memoire.ecrire(CLE_JOUEUR, { token: retourDiscord[2], ...JSON.parse(decodeURIComponent(escape(atob(retourDiscord[2].split(".")[0].replace(/-/g, "+").replace(/_/g, "/"))))) }); motDiscord = ""; vientDeDiscord = true; } catch {}
    else if (retourDiscord[2] === "annule") motDiscord = "Connexion annulée. Réessaie quand tu veux.";
  }
  const lienDiscord = page => `${CONFIG.serveurStaff}/discord/connexion?page=${page}`;
  /* la connexion n'est demandée que si les clés Discord sont réglées sur le serveur */
  const discordActif = fetch(CONFIG.serveurStaff + "/discord/etat").then(r => r.json()).then(d => d.actif === true).catch(() => false);
  window.DFR = { joueur, lienDiscord, discordActif, motDiscord, oublier: () => memoire.ecrire(CLE_JOUEUR, null) };
  discordActif.then(oui => {
    if (!oui) return;
    const j = joueur(), page = $("#contact-form") ? "contact" : $("#candidature") ? "candidature" : $("#ticket") ? "ticket" : "accueil";
    $("#menu .seul-mobile").insertAdjacentHTML("beforebegin", `<a class="compte-discord" href="${j ? "ticket.html" : lienDiscord(page)}">${j ? net(j.name) : "Connexion"}</a>`);
    if (motDiscord) dire(motDiscord); else if (vientDeDiscord) dire(`Connecté : ${j?.name || ""}`);
  });

  /* --- Liens à renseigner dans config.js --- */
  const NOMS = { discord: "Discord", tiktok: "TikTok", instagram: "Instagram", youtube: "YouTube", twitch: "Twitch", x: "X" };
  function brancherLiens(racine = document) {
    $$("[data-lien]", racine).forEach(a => {
      const url = CONFIG.liens[a.dataset.lien];
      if (/^https?:\/\//.test(url || "")) { a.href = url; a.target = "_blank"; a.rel = "noopener"; a.classList.remove("a-remplir"); }
      else { a.classList.add("a-remplir"); a.setAttribute("role", "button"); a.tabIndex = 0; }
    });
  }
  const signaler = a => dire(`Lien ${NOMS[a.dataset.lien]} à ajouter dans js/config.js`);
  document.addEventListener("click", e => { const a = e.target.closest("[data-lien]:not([href])"); if (a) signaler(a); });
  document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches?.("[data-lien]:not([href])")) { e.preventDefault(); signaler(e.target); } });
  $$("[data-nom-en-jeu]").forEach(n => n.textContent = CONFIG.nomEnJeu);
  $$("[data-annee]").forEach(n => n.textContent = new Date().getFullYear());

  /* --- Menu --- */
  const entete = $(".entete"), burger = $(".burger"), bas = $("#barre-menu");
  const menu = ouvert => { entete.classList.toggle("ouvert", ouvert); document.body.classList.toggle("fige", ouvert); burger.setAttribute("aria-expanded", ouvert); burger.setAttribute("aria-label", ouvert ? "Fermer le menu" : "Ouvrir le menu"); bas.setAttribute("aria-expanded", ouvert); $("span", bas).textContent = ouvert ? "Fermer" : "Menu"; };
  [burger, bas].forEach(b => b.addEventListener("click", () => menu(!entete.classList.contains("ouvert"))));
  $(".barre").addEventListener("click", e => e.target.closest("a") && menu(false));
  $(".menu").addEventListener("click", e => e.target.closest("a") && menu(false));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && entete.classList.contains("ouvert")) { menu(false); (burger.offsetParent ? burger : bas).focus(); } });
  let avant = 0;
  const defile = () => {
    entete.classList.toggle("descendu", scrollY > 40);
    /* sur téléphone, l'en-tête se cache quand on descend */
    if (Math.abs(scrollY - avant) > 8) { entete.classList.toggle("cache", scrollY > avant && scrollY > 160); avant = scrollY; }
  };
  addEventListener("scroll", defile, { passive: true }); defile();

  /* --- Grand titre : réduit jusqu'à tenir dans l'écran, même si le téléphone agrandit les textes --- */
  const nomGeant = $(".ouverture h1");
  if (nomGeant) {
    const ajuster = () => {
      nomGeant.style.fontSize = "";
      let taille = parseFloat(getComputedStyle(nomGeant).fontSize);
      for (let i = 0; i < 6 && nomGeant.clientWidth && nomGeant.scrollWidth > nomGeant.clientWidth; i++) {
        taille *= nomGeant.clientWidth / nomGeant.scrollWidth * .985;
        nomGeant.style.fontSize = taille + "px";
      }
    };
    let largeur = 0;
    new ResizeObserver(() => { if (nomGeant.clientWidth !== largeur) { largeur = nomGeant.clientWidth; ajuster(); } }).observe(nomGeant);
    document.fonts?.ready.then(ajuster); ajuster();
  }

  /* --- Actualités : celles de contenu.js, plus celles publiées depuis l'espace staff --- */
  const CATEGORIES = ["Annonce", "Mise à jour", "Événement", "Nouveauté"];
  const jourLocal = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  /* la catégorie est rangée au début du titre : « [Événement] Mon titre » */
  const depuisServeur = a => {
    const m = String(a.titre || "").match(/^\[([^\]]+)\]\s*(.*)$/), ok = m && CATEGORIES.includes(m[1]), texte = String(a.texte || "").trim();
    return { id: a.id, titre: ok ? m[2] : String(a.titre || ""), categorie: ok ? m[1] : "Annonce", date: jourLocal(a.date), auteur: a.auteur,
      image: /^data:image\/|^https:\/\//.test(a.image || "") ? a.image : "images/facade.webp",
      resume: texte.length > 130 ? texte.slice(0, 127).trimEnd() + "…" : texte, texte: texte ? texte.split(/\n+/) : [] };
  };
  let actus = [...ACTUS], filtre = "Tout";
  const fiche = $("#article"), une = $("#une"), breve = $("#breve"), grille = $("#actus"), filtres = $("#filtres");
  const carte = (a, i, vue = true) => `<button class="actu" type="button" data-actu="${i}">
    ${vue ? `<span class="vue"><img src="${net(a.image)}" alt="" loading="lazy" width="800" height="500"></span>` : ""}
    <span class="info"><b>${net(a.categorie)}</b><span>${dateFr(a.date)}</span></span>
    <strong>${net(a.titre)}</strong>${a.resume ? `<span class="resume">${net(a.resume)}</span>` : ""}</button>`;
  function rendreActus() {
    if (!actus.length) return;
    if (une) une.innerHTML = carte(actus[0], 0) + `<div class="suite">${actus.slice(1, 4).map((a, i) => carte(a, i + 1, false)).join("")}</div>`;
    if (breve) { breve.dataset.actu = 0; $("strong", breve).textContent = actus[0].titre; $("small", breve).textContent = `${actus[0].categorie}, ${dateFr(actus[0].date)}`; }
    if (grille) {
      const cats = ["Tout", ...CATEGORIES.filter(c => actus.some(a => a.categorie === c))]; if (!cats.includes(filtre)) filtre = "Tout";
      filtres.hidden = cats.length < 3; /* une seule catégorie : rien à filtrer */
      filtres.innerHTML = cats.map(c => `<button type="button" aria-pressed="${c === filtre}">${net(c)}</button>`).join("");
      grille.innerHTML = actus.map((a, i) => filtre === "Tout" || a.categorie === filtre ? carte(a, i) : "").join("");
    }
  }
  filtres?.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    filtre = b.textContent;
    document.startViewTransition && !calme ? document.startViewTransition(rendreActus) : rendreActus();
  });
  rendreActus();
  if (une || grille) fetch(CONFIG.serveurStaff + "/journal").then(r => r.ok ? r.json() : []).then(l => {
    if (!Array.isArray(l) || !l.length) return;
    actus = [...l.map(depuisServeur), ...ACTUS].sort((a, b) => b.date.localeCompare(a.date)); rendreActus();
  }).catch(() => {}); /* serveur injoignable : les actualités de base restent affichées */
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-actu]"); if (!b || !fiche) return;
    e.preventDefault();
    const a = actus[b.dataset.actu];
    $(".contenu", fiche).innerHTML = `<img class="photo" src="${net(a.image)}" alt=""><div class="texte"><p class="doux">${net(a.categorie)}, ${dateFr(a.date)}</p><h2>${net(a.titre)}</h2>${a.texte.map(p => `<p>${net(p)}</p>`).join("")}</div>`;
    fiche.showModal(); fiche.scrollTop = 0;
  });
  fiche?.addEventListener("click", e => { if (e.target === fiche || e.target.closest(".fermer")) fiche.close(); });

  /* --- Une journée sur DAY FRANCE --- */
  const heure = $("#heure");
  if (heure) {
    const calque = { midi: $("#ciel-midi"), soir: $("#ciel-soir"), nuit: $("#ciel-nuit") };
    const rampe = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
    const reperes = $("#reperes"); let courant;
    reperes.innerHTML = JOURNEE.map((m, i) => `<button type="button" data-i="${i}">${net(m.nom)}</button>`).join("");
    const regler = v => {
      const h = Math.floor(v) % 24, min = String(Math.floor((v % 1) * 60 + .01)).padStart(2, "0");
      const txt = `${String(h).padStart(2, "0")}:${min}`;
      $("#horloge").textContent = txt; heure.setAttribute("aria-valuetext", txt);
      calque.midi.style.opacity = rampe(v, 10.4, 11.4); calque.soir.style.opacity = rampe(v, 17.4, 18.4);
      calque.nuit.style.opacity = rampe(v, 23.4, 24.4);
      const m = JOURNEE.findLast(x => v >= x.de) ?? JOURNEE[0];
      if (m !== courant) {
        courant = m; $("#moment h3").textContent = m.titre; $("#moment p").textContent = m.texte;
        $$("button", reperes).forEach((b, i) => b.setAttribute("aria-pressed", JOURNEE[i] === m));
      }
    };
    let anim;
    const aller = cible => {
      cancelAnimationFrame(anim); const dep = +heure.value, t0 = performance.now();
      if (calme) { heure.value = cible; return regler(cible); }
      const pas = t => { const k = Math.min(1, (t - t0) / 1100), e = 1 - (1 - k) ** 3, v = dep + (cible - dep) * e; heure.value = v; regler(v); if (k < 1) anim = requestAnimationFrame(pas); };
      anim = requestAnimationFrame(pas);
    };
    heure.addEventListener("input", () => { cancelAnimationFrame(anim); regler(+heure.value); });
    reperes.addEventListener("click", e => { const b = e.target.closest("button"); if (b) aller(JOURNEE[b.dataset.i].repere); });
    const ici = new Date(); let v = ici.getHours() + ici.getMinutes() / 60; if (v < 6) v += 24;
    heure.value = v; regler(v); /* on part de l'heure réelle du visiteur */
  }

  /* --- Équipe --- */
  const equipe = $("#equipe-liste");
  if (equipe) equipe.innerHTML = EQUIPE.map((r, i) => `<section class="rang${i < 2 && r.membres.length === 1 ? " tete" : ""}"><div><h2>${net(r.rang)}</h2><p>${net(r.role)}</p></div><div class="membres">${r.membres.map(m => `
    <article class="membre${m.pseudo ? "" : " vide"}"><div class="portrait">${m.photo ? `<img src="${net(m.photo)}" alt="Photo de ${net(m.pseudo)}" loading="lazy">` : `<img class="logo-vide" src="images/logo.webp" alt="" loading="lazy"><small>Photo à ajouter</small>`}</div><div><h3>${net(m.pseudo || "Pseudo à compléter")}</h3><p>${net(m.fonction)}</p></div></article>`).join("")}</div></section>`).join("");

  /* --- Règlement --- */
  const regles = $("#regles");
  if (regles) {
    const nb = REGLEMENT.reduce((n, c) => n + c.articles.length, 0);
    $("#nb-regles").textContent = nb;
    const surligne = (t, q) => { if (!q) return net(t); const i = simple(t).indexOf(q); return i < 0 ? net(t) : net(t.slice(0, i)) + `<mark>${net(t.slice(i, i + q.length))}</mark>` + surligne(t.slice(i + q.length), q); };
    const simple = t => [...t].map(c => c.normalize("NFD")[0].toLowerCase()).join("");
    $("#sommaire").innerHTML = REGLEMENT.map(c => `<a href="#${c.id}">${net(c.court)}<small>${c.articles.length}</small></a>`).join("");
    const afficher = (brut = "") => {
      const q = simple(brut.trim()); let trouves = 0;
      regles.innerHTML = REGLEMENT.map((c, i) => {
        const arts = c.articles.map((a, j) => {
          if (q && !simple(a.t + " " + a.c.join(" ")).includes(q)) return "";
          trouves++;
          return `<details class="regle"${q ? " open" : ""}><summary><span>${i + 1}.${j + 1}</span>${`<b>${surligne(a.t, q)}</b>`}<i aria-hidden="true"></i></summary><div class="corps">${a.c.map(p => `<p>${surligne(p, q)}</p>`).join("")}</div></details>`;
        }).join("");
        if (q && !arts) return "";
        const ech = c.echelle && !q ? `<ol class="echelle">${c.echelle.map((e, k) => `<li style="--p:${10 + k * 22}%;--l:${68 + k * 8}%"><b>${net(e.n)}</b><span>${net(e.d)}</span></li>`).join("")}</ol>` : "";
        return `<section class="chapitre" id="${c.id}"><h2>${net(c.titre)}</h2><p>${net(c.intro)}</p>${ech}${arts}</section>`;
      }).join("") || `<div class="chapitre"><h2>Aucun article trouvé</h2><p>Essaie un mot plus court, comme « vol » ou « arme », ou pose ta question en ticket.</p></div>`;
      $("#bilan").textContent = q ? `${trouves} article${trouves > 1 ? "s" : ""} trouvé${trouves > 1 ? "s" : ""}` : "";
      suivre();
    };
    const oeil = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$("#sommaire a").forEach(a => { const on = a.hash === "#" + e.target.id; if (on && !a.classList.contains("actif") && innerWidth <= 900) a.parentElement.scrollTo({ left: a.offsetLeft - 20, behavior: "smooth" }); a.classList.toggle("actif", on); }); }), { rootMargin: "-25% 0px -65% 0px" });
    const suivre = () => { oeil.disconnect(); $$(".chapitre[id]", regles).forEach(s => oeil.observe(s)); };
    afficher();
    const haut = () => scrollY < 250 && $$("#sommaire a").forEach((a, i) => a.classList.toggle("actif", !i));
    addEventListener("scroll", haut, { passive: true }); haut();
    $("#chercher").addEventListener("input", e => afficher(e.target.value));
  }

  /* --- Entreprises : la liste vient du serveur, les patrons la tiennent à jour --- */
  const logoEnt = e => e.logo ? `<img src="${CONFIG.serveurStaff}/entreprises/logo?id=${encodeURIComponent(e.id)}&amp;v=${e.maj}" alt="" loading="lazy" width="96" height="96">` : `<b aria-hidden="true">${net(e.nom[0].toUpperCase())}</b>`;
  const lireEntreprises = async () => { const r = await fetch(CONFIG.serveurStaff + "/entreprises"); if (!r.ok) throw 0; return r.json(); };
  const listeEnt = $("#entreprises");
  if (listeEnt) {
    let ents = [], vue = "toutes"; const f = $("#ent-filtres");
    const VUES = { toutes: ["Toutes", () => true], ouvertes: ["Ouvertes", e => e.ouverte], recrutent: ["Qui recrutent", e => e.recrute], reprendre: ["Sans patron", e => e.reprendre] };
    const etat = e => `<span class="etat${e.ouverte ? "" : " ferme"}">${e.ouverte ? "Ouvert" : "Fermé"}</span>`;
    const rendre = () => {
      f.innerHTML = Object.entries(VUES).map(([k, [n, t]]) => `<button type="button" data-vue="${k}" aria-pressed="${k === vue}">${n} <small>${ents.filter(t).length}</small></button>`).join("");
      listeEnt.innerHTML = ents.filter(VUES[vue][1]).map(e => `<button type="button" class="ent" data-ent="${net(e.id)}"><span class="ent-logo">${logoEnt(e)}</span><span class="ent-nom"><strong>${net(e.nom)}</strong><small>${net(e.secteur)}</small></span><span class="ent-etats">${etat(e)}${e.recrute ? "<i>Recrute</i>" : ""}</span></button>`).join("") || `<p class="doux">${{ toutes: "Aucune entreprise pour le moment.", ouvertes: "Aucune entreprise n'est ouverte pour le moment.", recrutent: "Aucune entreprise ne recrute pour le moment.", reprendre: "Toutes les entreprises ont un patron." }[vue]}</p>`;
    };
    f.onclick = e => { const b = e.target.closest("button"); if (b) { vue = b.dataset.vue; rendre(); } };
    listeEnt.onclick = x => {
      const b = x.target.closest("[data-ent]"), e = b && ents.find(i => i.id === b.dataset.ent); if (!e) return;
      const depuis = e.ouverte && e.depuis ? `, depuis ${new Date(e.depuis).toLocaleString("fr-FR", { weekday: "long", hour: "2-digit", minute: "2-digit" })}` : "";
      $(".contenu", fiche).innerHTML = `<div class="texte ent-fiche"><div class="ent-tete"><span class="ent-logo">${logoEnt(e)}</span><div><h2>${net(e.nom)}</h2><p class="doux">${net(e.secteur)}</p></div></div>
        <dl><div><dt>Entreprise</dt><dd>${e.ouverte ? "Ouverte" : "Fermée"}${depuis}</dd></div><div><dt>Recrutement</dt><dd>${e.recrute ? "Ouvert" : "Fermé"}</dd></div>${e.patron || e.reprendre ? `<div><dt>Patron</dt><dd>${e.patron ? net(e.patron) : "Place libre"}</dd></div>` : ""}</dl>
        ${e.bio ? `<p class="ent-bio">${net(e.bio)}</p>` : ""}${e.recrute ? `<a class="bouton" href="candidatures.html?entreprise=${encodeURIComponent(e.id)}#formulaire">Postuler</a>` : ""}</div>`;
      fiche.setAttribute("aria-label", e.nom); fiche.showModal(); fiche.scrollTop = 0;
    };
    const charger = async () => {
      try { ents = (await lireEntreprises()).sort((a, b) => b.ouverte - a.ouverte || b.recrute - a.recrute || a.nom.localeCompare(b.nom, "fr")); rendre(); }
      catch { if (!ents.length) listeEnt.innerHTML = `<p class="doux">La liste ne s'affiche pas pour le moment. Recharge la page dans un instant.</p>`; }
    };
    listeEnt.innerHTML = `<p class="doux">Chargement…</p>`; charger();
    setInterval(() => !document.hidden && charger(), 60000);
  }

  /* --- Recrutements --- */
  const poles = $("#poles");
  if (poles) poles.innerHTML = POLES.map(p => {
    const ext = CONFIG.formulaires.externes[p.id];
    const bouton = !p.ouvert ? `<button class="bouton" type="button" disabled>Candidatures fermées</button>`
      : ext ? `<a class="bouton" href="${net(ext)}" target="_blank" rel="noopener">Postuler</a>`
      : `<button class="bouton" type="button" data-postuler="${p.id}">Postuler</button>`;
    return `<article class="pole" id="${p.id}"><div class="vue">${p.image ? `<img src="${net(p.image)}" alt="" loading="lazy">` : `<b aria-hidden="true">${net(p.nom)}</b>`}</div><div class="texte"><p class="etat${p.ouvert ? "" : " ferme"}">${p.ouvert ? "Recrutement ouvert" : "Recrutement fermé"}</p><h2>${net(p.titre)}</h2><p>${net(p.texte)}</p><ul>${p.attendu.map(x => `<li>${net(x)}</li>`).join("")}</ul>${bouton}</div></article>`;
  }).join("");

  /* --- Formulaires : affichage, brouillon, vérification, envoi --- */
  function champ(c, pre) {
    const id = `${pre}-${c.id}`, lie = `aria-describedby="${id}-e"`;
    const corps = c.type === "zone" ? `<textarea id="${id}" name="${c.id}" maxlength="${c.max}" ${lie} placeholder="${net(c.ex || "")}"></textarea>`
      : c.type === "liste" ? `<select id="${id}" name="${c.id}" ${lie}><option value="">Choisir</option>${c.choix.map(o => `<option>${net(o)}</option>`).join("")}</select>`
      : `<input id="${id}" name="${c.id}" type="${c.type || "text"}" ${c.id === "discord" ? 'autocapitalize="none" spellcheck="false"' : ""} ${c.type === "number" ? 'inputmode="numeric" min="1" max="99"' : 'maxlength="80"'} ${lie} placeholder="${net(c.ex || "")}" autocomplete="off">`;
    return `<div class="champ${c.plein ? " plein" : ""}"><label for="${id}">${c.type === "zone" ? `<span class="compte" data-compte="${id}"></span>` : ""}${net(c.nom)}${c.aide ? `<span class="aide">${net(c.aide)}</span>` : ""}</label>${corps}<span class="erreur" id="${id}-e" role="alert"></span></div>`;
  }
  function verifier(c, v) {
    v = v.trim();
    if (!v) return c.type === "liste" ? "Choisis une réponse dans la liste." : "Ce champ est nécessaire.";
    if (c.type === "number") { const n = +v; if (!Number.isInteger(n) || n < 1 || n > 99) return "Indique ton âge en chiffres."; if (c.min && n < c.min) return `Il faut avoir ${c.min} ans ou plus pour ce poste.`; }
    if (c.id === "discord" && !/^@?[a-z0-9._]{2,32}$/i.test(v)) return "Écris ton nom d'utilisateur Discord, par exemple : jean.dupont";
    if (c.mini && v.length < c.mini) return `Encore ${c.mini - v.length} caractère${c.mini - v.length > 1 ? "s" : ""} minimum.`;
    return "";
  }
  function formulaire(form, { champs, cle, titre, accord, envoi, page }) {
    const pre = form.id, zone = $(".champs", form), res = $(".resultat", form), envoyer = $("[type=submit]", form);
    zone.innerHTML = champs.map(c => champ(c, pre)).join("") + (accord ? `<div class="champ plein"><label class="case" for="${pre}-accord"><input type="checkbox" id="${pre}-accord" name="accord"><span>${accord}</span></label><span class="erreur" id="${pre}-accord-e" role="alert"></span></div>` : "");
    res.hidden = true; envoyer.disabled = false;
    const el = c => form.elements[c.id];
    const montrer = (c, m) => { $(`#${pre}-${c.id}-e`).textContent = m; el(c).setAttribute("aria-invalid", !!m); return !m; };
    const compter = c => { if (c.type === "zone") $(`[data-compte="${pre}-${c.id}"]`).textContent = `${el(c).value.length} / ${c.max}`; };
    const brouillon = memoire.lire(cle) || {};
    champs.forEach(c => {
      if (brouillon[c.id]) el(c).value = brouillon[c.id];
      compter(c);
      el(c).addEventListener("input", () => { compter(c); if (el(c).getAttribute("aria-invalid") === "true") montrer(c, verifier(c, el(c).value)); memoire.ecrire(cle, Object.fromEntries(champs.map(x => [x.id, el(x).value]))); });
      el(c).addEventListener("blur", () => el(c).value && montrer(c, verifier(c, el(c).value)));
    });
    /* identité Discord : sans connexion, le formulaire attend ; avec, le pseudo est rempli tout seul */
    const identite = () => {
      const j = joueur(), d = form.elements.discord; $(".identite", form)?.remove();
      form.classList.toggle("verrou", !j); d.closest(".champ").hidden = !!j; if (j) d.value = j.pseudo;
      form.insertAdjacentHTML("afterbegin", j ? `<p class="identite">Connecté avec Discord : <b>${net(j.name)}</b> (${net(j.pseudo)}) <button type="button" class="lien">Changer de compte</button></p>`
        : `<div class="identite"><h3>Connecte-toi avec Discord</h3><p>${page.motif} Seuls ton pseudo et le numéro de ton compte Discord nous sont transmis.</p><a class="bouton" href="${net(page.lien())}">Se connecter avec Discord</a></div>`);
      const b = $(".identite button", form); if (b) b.onclick = () => { DFR.oublier(); d.value = ""; identite(); };
    };
    if (page && !/^https:/.test(CONFIG.formulaires.envoi)) discordActif.then(oui => oui && identite());
    form.onsubmit = async e => {
      e.preventDefault();
      if (form.elements.site_web?.value) return; /* piège à robots */
      const faux = champs.filter(c => !montrer(c, verifier(c, el(c).value)));
      let okAccord = true;
      if (accord) { okAccord = form.elements.accord.checked; $(`#${pre}-accord-e`).textContent = okAccord ? "" : "Coche cette case pour continuer."; }
      if (faux.length || !okAccord) { (faux.length ? el(faux[0]) : form.elements.accord).focus(); return; }
      const t = typeof titre === "function" ? titre() : titre;
      const texte = `**${t}**\n\n` + champs.map(c => `**${c.court || c.nom}**\n${el(c).value.trim()}`).join("\n\n");
      const valeurs = Object.fromEntries(champs.map(c => [c.id, el(c).value.trim()]));
      const partir = /^https:\/\//.test(CONFIG.formulaires.envoi) ? () => formspree(t) : envoi && (() => envoi(valeurs));
      if (!partir) return bilan("Ton message est prêt", "Copie-le, puis colle-le dans un ticket sur le Discord de DAY FRANCE.", { texte });
      envoyer.disabled = true; envoyer.textContent = "Envoi en cours…";
      try {
        const ok = await partir();
        memoire.ecrire(cle, null); form.reset(); champs.forEach(compter); if ($(".identite", form)) identite();
        bilan(ok.titre, ok.message, { lien: ok.lien });
      } catch (x) { if (x.connexion) { DFR.oublier(); identite(); dire("Reconnecte-toi avec Discord. Ton texte est gardé."); } else bilan("L'envoi n'est pas passé", `${x.message || "Vérifie ta connexion et réessaie."} Tu peux aussi copier ton texte et l'envoyer sur le Discord.`, { texte }); }
      envoyer.disabled = false; envoyer.textContent = envoyer.dataset.texte;
    };
    async function formspree(t) {
      const r = await fetch(CONFIG.formulaires.envoi, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ _subject: t, ...Object.fromEntries(champs.map(c => [c.court || c.nom, el(c).value.trim()])) }) });
      if (!r.ok) throw new Error("");
      return { titre: "C'est envoyé", message: "Le staff a reçu ton message. La réponse arrive sur Discord." };
    }
    function bilan(h, p, { texte, lien } = {}) {
      res.innerHTML = `<h3 tabindex="-1">${h}</h3><p>${p}</p>${texte ? `<pre tabindex="0"></pre><div class="boutons"><button class="bouton" type="button" data-copier>Copier le texte</button><a class="bouton verre" data-lien="discord">Ouvrir le Discord</a></div>` : ""}${lien ? `<div class="boutons" style="margin-top:18px"><a class="bouton" href="${net(lien)}">Suivre mon ticket</a></div>` : ""}`;
      res.hidden = false;
      if (texte) {
        $("pre", res).textContent = texte; brancherLiens(res);
        $("[data-copier]", res).onclick = async () => {
          try { await navigator.clipboard.writeText(texte); dire("Texte copié"); }
          catch { getSelection().selectAllChildren($("pre", res)); dire("Texte sélectionné : copie-le depuis le menu de ton appareil"); }
        };
      }
      $("h3", res).focus({ preventScroll: true }); res.scrollIntoView({ behavior: calme ? "auto" : "smooth", block: "center" });
    }
  }

  async function versServeur(chemin, corps) {
    let r; try { r = await fetch(CONFIG.serveurStaff + chemin, { method: "POST", headers: { "Content-Type": "application/json", ...(joueur() ? { Authorization: "Bearer " + joueur().token } : {}) }, body: JSON.stringify(corps) }); } catch { throw new Error("Le serveur ne répond pas."); }
    const d = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(d.error || "Le serveur a rencontré un problème."), { connexion: r.status === 401 }); return d;
  }

  const cand = $("#candidature");
  if (cand) {
    const choix = $("#choix-pole");
    choix.innerHTML = POLES.filter(p => p.ouvert && !CONFIG.formulaires.externes[p.id]).map(p => `<button type="button" data-postuler="${p.id}">${net(p.nom)}</button>`).join("");
    let visee = null; /* entreprise choisie depuis la page Entreprises */
    const ouvrir = id => {
      const p = POLES.find(x => x.id === id); if (!p) return;
      visee = null; $("#pour-entreprise").hidden = true;
      $$("button", choix).forEach(b => b.setAttribute("aria-pressed", b.dataset.postuler === id));
      memoire.ecrire("dayfrance-pole", id);
      formulaire(cand, {
        cle: "dayfrance-candidature-" + id,
        page: { motif: "Il faut être connecté pour postuler.", lien: () => lienDiscord("candidature") + (visee ? "&entreprise=" + visee.id : "") },
        titre: () => p.services ? `Candidature : ${cand.elements.service.value}` : `Candidature : ${p.nom}`,
        envoi: async v => {
          const question = c => c === "situation" ? $('label[for="candidature-situation"] .aide').textContent : { dispo: "Disponibilités", experience: "Expérience", motivation: "Pourquoi toi ?" }[c];
          await versServeur("/candidature", { type: p.services ? "services" : "staff", service: visee?.nom || v.service || p.nom, discord: v.discord, age: Number(v.age), personnage: v.personnage, reponses: ["dispo", "experience", "motivation", "situation"].map(c => ({ q: question(c), r: v[c] })) });
          return { titre: "Candidature envoyée", message: "Le fondateur va la lire. La réponse arrivera sur Discord : garde tes messages privés ouverts." };
        },
        accord: `J'ai lu le règlement de DAY FRANCE et mes réponses sont sincères.`,
        champs: [
          ...(p.services ? [{ id: "service", nom: "Service ou projet visé", court: "Service", type: "liste", choix: Object.keys(p.services), plein: true }] : []),
          { id: "discord", nom: "Nom d'utilisateur Discord", court: "Discord", ex: "jean.dupont" },
          { id: "age", nom: "Âge", type: "number", min: p.ageMin, ex: String(p.ageMin) },
          { id: "personnage", nom: "Prénom et nom de ton personnage", court: "Personnage", ex: "Jean Dupont", mini: 3 },
          { id: "dispo", nom: "Tes disponibilités", court: "Disponibilités", ex: "En semaine après 20 h, le week-end", mini: 5 },
          { id: "experience", nom: "Ton expérience", court: "Expérience", aide: "Nova-Life, autres serveurs roleplay, postes déjà tenus. Débutant ? Dis-le simplement.", type: "zone", mini: 30, max: 400, plein: true },
          { id: "motivation", nom: "Pourquoi toi ?", court: "Motivation", aide: "Ce qui te donne envie de rejoindre ce service, et ce que tu veux y apporter.", type: "zone", mini: 100, max: 600, plein: true },
          { id: "situation", nom: "Mise en situation", aide: p.services ? "Choisis d'abord un service en haut du formulaire." : p.situation, type: "zone", mini: 100, max: 700, plein: true }
        ]
      });
      question();
    };
    /* la question de mise en situation suit le service choisi */
    const question = () => {
      const p = POLES.find(x => x.services && cand.elements.service), s = cand.elements.service?.value;
      if (p) $('label[for="candidature-situation"] .aide').textContent = p.services[s] || "Choisis d'abord un service en haut du formulaire.";
    };
    cand.addEventListener("change", e => e.target.name === "service" && question());
    document.addEventListener("click", e => {
      const b = e.target.closest("[data-postuler]"); if (!b) return;
      ouvrir(b.dataset.postuler);
      if (!choix.contains(b)) $("#formulaire").scrollIntoView({ behavior: calme ? "auto" : "smooth" });
    });
    const premier = $$("button", choix).map(b => b.dataset.postuler), garde = memoire.lire("dayfrance-pole");
    if (premier.length) ouvrir(premier.includes(garde) ? garde : premier[0]); else $("#formulaire").hidden = true;
    /* lien « Postuler » d'une entreprise : le bon service est choisi d'avance */
    const demandee = new URLSearchParams(location.search).get("entreprise");
    if (demandee && premier.includes("services")) lireEntreprises().then(l => {
      const e = l.find(x => x.id === demandee), mot = $("#pour-entreprise"); if (!e) return;
      if (!e.recrute) { mot.textContent = `${e.nom} ne recrute pas en ce moment.`; mot.hidden = false; return; }
      ouvrir("services"); visee = e; const co = $(".identite a", cand); if (co) co.href = lienDiscord("candidature") + "&entreprise=" + e.id;
      const t = e.nom + " " + e.secteur, noms = Object.keys(POLES.find(p => p.id === "services").services);
      const mots = [[/gendarm/i, /gendarm/i], [/police/i, /police/i], [/samu|ems\b|h[oô]pital/i, /ems/i], [/pompier/i, /pompier/i], [/avocat|juridi|justice/i, /justice/i], [/mairie/i, /mairie/i]].find(([a]) => a.test(t));
      const s = cand.elements.service; s.value = noms.find(n => (mots ? mots[1] : /entreprise/i).test(n)) || ""; s.closest(".champ").hidden = !!s.value; question();
      mot.textContent = `Candidature pour : ${e.nom}`; mot.hidden = false;
    }).catch(() => {});
  }
  const contact = $("#contact-form");
  if (contact) formulaire(contact, {
    cle: "dayfrance-ticket", titre: "Ticket depuis le site", page: { motif: "Il faut être connecté pour ouvrir un ticket.", lien: () => lienDiscord("contact") },
    envoi: async v => {
      const d = await versServeur("/tickets", { pour: v.pour === "Fondateur" ? "fondateur" : "moderation", discord: v.discord, objet: v.objet, message: v.message });
      memoire.ecrire("dayfrance-tickets", [{ cle: d.cle, numero: d.numero, objet: v.objet }, ...(memoire.lire("dayfrance-tickets") || [])].slice(0, 20));
      return { titre: `Ticket n° ${d.numero} envoyé`, message: "La réponse s'affichera sur la page de ton ticket. Garde bien ce lien : il est à toi, ne le partage pas.", lien: `ticket.html#suivi-${d.cle}` };
    },
    champs: [
      { id: "pour", nom: "À qui veux-tu écrire ?", court: "Pour", aide: "Un ticket « Fondateur » n'est lu que par lui. Les autres sont lus par toute l'équipe de modération.", type: "liste", choix: ["Équipe de modération", "Fondateur"], plein: true },
      { id: "discord", nom: "Nom d'utilisateur Discord", court: "Discord", ex: "jean.dupont" },
      { id: "objet", nom: "Sujet", type: "liste", choix: ["Question sur le serveur", "Signaler un joueur", "Contester une sanction", "Bug ou objet perdu", "Problème pour se connecter", "Partenariat", "Autre"] },
      { id: "message", nom: "Message", aide: "Explique ce qui s'est passé, avec l'heure et les noms. Tu peux coller un lien vers une vidéo.", type: "zone", mini: 20, max: 1400, plein: true }
    ] });

  /* après la connexion, on revient au formulaire */
  if (vientDeDiscord) { const z = contact ? $("#contact") : cand && $("#formulaire"); if (z) setTimeout(() => z.scrollIntoView(), 80); }

  brancherLiens();

  /* --- Version une seule page (aperçu) : les pages se changent sans rechargement --- */
  const pages = $$("[data-page]");
  if (pages.length) {
    const titreSite = "DAY FRANCE"; let actuelle;
    const aller = premier => {
      const id = decodeURIComponent(location.hash.slice(1)) || "accueil";
      const cible = document.getElementById(id);
      const page = pages.find(p => p.dataset.page === id) || cible?.closest("[data-page]") || pages[0];
      const placer = () => { const c = page.dataset.page !== id && cible; c ? c.scrollIntoView({ behavior: "instant" }) : scrollTo({ top: 0, behavior: "instant" }); };
      if (page === actuelle) return page.dataset.page === id ? placer() : undefined;
      const changer = () => {
        pages.forEach(p => p.hidden = p !== page); actuelle = page;
        $$(".menu a, .barre a").forEach(a => a.hash === "#" + page.dataset.page ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
        document.title = page.dataset.page === "accueil" ? titreSite : `${page.dataset.titre} | ${titreSite}`; placer();
      };
      !premier && document.startViewTransition && !calme ? document.startViewTransition(changer).ready.catch(() => {}) : changer();
    };
    addEventListener("hashchange", () => aller()); aller(true);
  } else if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: "instant" });
}
