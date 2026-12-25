/* =====================================================================
   DAY FRANCE — suivi d'un ticket par le joueur
   Le lien contient une clé secrète : c'est elle qui ouvre le ticket.
   ===================================================================== */
{
  const $ = (s, r = document) => r.querySelector(s), CLE = "dayfrance-tickets";
  const net = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const quand = t => new Date(t).toLocaleString("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  const zone = $("#ticket"); let cle = "", id = 0, vu = "", brouillon = "";
  const mes = () => { try { return JSON.parse(localStorage.getItem(CLE)) || []; } catch { return []; } };
  async function api(options = {}, chemin = "") {
    let r; try { r = await fetch(CONFIG.serveurStaff + (chemin || "/ticket" + (id ? "?id=" + id : "")), { ...options, headers: { "Content-Type": "application/json", Authorization: "Bearer " + (cle || DFR.joueur()?.token) } }); } catch { throw new Error("Le serveur ne répond pas. Vérifie ta connexion et réessaie."); }
    const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || "Le serveur a rencontré un problème."); return d;
  }
  async function liste(message = "") {
    const actif = await DFR.discordActif, j = actif && DFR.joueur(); let l = mes().map(t => ({ ...t, lien: "suivi-" + t.cle }));
    if (j) try {
      const s = await api({}, "/mes-tickets"), n = s.map(t => t.id);
      l = [...s.map(t => ({ numero: t.id, objet: t.objet, lien: "ticket-" + t.id, etat: t.etat !== "ouvert" ? "Fermé" : t.attend === "joueur" ? "Réponse reçue" : "En attente" })), ...l.filter(t => !n.includes(t.numero))];
    } catch (x) { message = message || x.message; }
    if (location.hash && !/^#tickets?$/.test(location.hash) && !message) return;
    const compte = !actif ? "" : j ? `<p class="identite">Connecté avec Discord : <b>${net(j.name)}</b> (${net(j.pseudo)}) <button type="button" class="lien" id="tk-sortir">Se déconnecter</button></p>` : `<div class="formulaire identite"><h3>Connecte-toi avec Discord</h3><p>Tu retrouveras tous tes tickets, même sur un autre appareil.</p><a class="bouton" href="${DFR.lienDiscord("ticket")}">Se connecter avec Discord</a></div>`;
    zone.innerHTML = `${message ? `<p class="erreur">${net(message)}</p>` : ""}${compte}<h2>Mes tickets</h2>${l.length ? `<div class="tk-liste">${l.map(t => `<a href="#${net(t.lien)}"><b>n° ${net(t.numero)}</b><span>${net(t.objet)}</span>${t.etat ? `<small>${t.etat}</small>` : ""}</a>`).join("")}</div>` : `<p class="doux">${j ? "Tu n'as pas encore ouvert de ticket." : "Aucun ticket sur cet appareil. Si tu en as ouvert un ailleurs, utilise le lien reçu à ce moment-là."}</p>`}<a class="bouton" href="communaute.html#contact" style="margin-top:26px">Ouvrir un ticket</a>`;
    const b = $("#tk-sortir"); if (b) b.onclick = () => { DFR.oublier(); location.reload(); };
  }
  function afficher(t) {
    const etat = t.etat !== "ouvert" ? "Fermé" : t.attend === "joueur" ? "Tu as une réponse" : "En attente d'une réponse";
    zone.innerHTML = `<a class="lien" href="#tickets">Mes tickets</a><div class="tk-tete"><div><h2>Ticket n° ${net(t.numero)}</h2><p class="doux">${net(t.objet)}, envoyé ${t.pour === "fondateur" ? "au fondateur" : "à l'équipe de modération"}</p></div><p class="etat${t.etat === "ouvert" ? "" : " ferme"}">${etat}</p></div>
      <div class="tk-fil">${t.messages.map(m => `<article class="${m.staff ? "staff" : ""}"><p><b>${m.staff ? net(m.auteur) + ", " + ["", "staff", "responsable", "co-fondateur", "fondateur"][m.staff] : "Toi"}</b><small>${quand(m.date)}</small></p><div>${net(m.texte)}</div></article>`).join("")}</div>
      ${t.etat === "ouvert" ? `<form class="formulaire" id="f-tk"><div class="champ"><label for="tk-message">Ta réponse</label><textarea id="tk-message" maxlength="1400" required></textarea></div><span class="erreur" role="alert"></span><button class="bouton" type="submit" style="margin-top:18px">Envoyer</button></form>` : `<p class="doux">Ce ticket est fermé. Si le problème revient, <a class="lien" href="communaute.html#contact">ouvres-en un nouveau</a>.</p>`}`;
    const f = $("#f-tk"); if (!f) return;
    const z = $("#tk-message"); z.value = brouillon; z.oninput = () => brouillon = z.value;
    f.onsubmit = async e => {
      e.preventDefault(); const b = $("button", f); b.disabled = true;
      try { const n = await api({ method: "POST", body: JSON.stringify({ message: z.value }) }); brouillon = ""; vu = JSON.stringify(n); afficher(n); } catch (x) { $(".erreur", f).textContent = x.message; b.disabled = false; }
    };
  }
  async function charger(discret) {
    try { const t = await api(), n = JSON.stringify(t); if (discret && (n === vu || document.activeElement?.id === "tk-message")) return; vu = n; afficher(t); }
    catch (x) { if (!discret) { cle = ""; id = 0; liste(x.message); } }
  }
  function ouvrir() {
    const m = location.hash.match(/^#suivi-([\w-]{32})$/); const k = location.hash.match(/^#ticket-(\d+)$/); cle = m ? m[1] : ""; id = k ? +k[1] : 0; vu = brouillon = "";
    if (id && !DFR.joueur()) { id = 0; return liste("Connecte-toi avec Discord pour ouvrir ce ticket."); }
    if (!cle && !id) return liste();
    zone.innerHTML = `<p class="doux">Chargement…</p>`; charger();
  }
  addEventListener("hashchange", ouvrir); ouvrir();
  setInterval(() => (cle || id) && !document.hidden && charger(true), 30000);
}
