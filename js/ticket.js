/* =====================================================================
   DAY FRANCE — suivi d'un ticket par le joueur
   Le lien contient une clé secrète : c'est elle qui ouvre le ticket.
   ===================================================================== */
{
  const $ = (s, r = document) => r.querySelector(s), CLE = "dayfrance-tickets";
  const net = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const quand = t => new Date(t).toLocaleString("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  const zone = $("#ticket"); let cle = "", vu = "", brouillon = "";
  const mes = () => { try { return JSON.parse(localStorage.getItem(CLE)) || []; } catch { return []; } };
  async function api(options = {}) {
    let r; try { r = await fetch(CONFIG.serveurStaff + "/ticket", { ...options, headers: { "Content-Type": "application/json", Authorization: "Bearer " + cle } }); } catch { throw new Error("Le serveur ne répond pas. Vérifie ta connexion et réessaie."); }
    const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || "Le serveur a rencontré un problème."); return d;
  }
  function liste(message = "") {
    const l = mes();
    zone.innerHTML = `${message ? `<p class="erreur">${net(message)}</p>` : ""}<h2>Mes tickets</h2>${l.length ? `<div class="tk-liste">${l.map(t => `<a href="#suivi-${net(t.cle)}"><b>n° ${net(t.numero)}</b><span>${net(t.objet)}</span></a>`).join("")}</div>` : `<p class="doux">Aucun ticket sur cet appareil. Si tu en as ouvert un ailleurs, utilise le lien reçu à ce moment-là.</p>`}<a class="bouton" href="communaute.html#contact" style="margin-top:26px">Ouvrir un ticket</a>`;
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
    catch (x) { if (!discret) { cle = ""; liste(x.message); } }
  }
  function ouvrir() {
    const m = location.hash.match(/^#suivi-([\w-]{32})$/); cle = m ? m[1] : ""; vu = brouillon = "";
    if (!cle) return liste();
    zone.innerHTML = `<p class="doux">Chargement…</p>`; charger();
  }
  addEventListener("hashchange", ouvrir); ouvrir();
  setInterval(() => cle && !document.hidden && charger(true), 30000);
}
