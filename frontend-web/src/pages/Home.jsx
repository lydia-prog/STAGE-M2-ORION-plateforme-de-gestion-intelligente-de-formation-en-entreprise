import { Link } from "react-router-dom";

// --- Importation des photos (frontend-web/src/assets/images) ---
import imgFormation from "../assets/images/formation.jpg";
import imgProgression from "../assets/images/progression.jpg";
import imgEvaluation from "../assets/images/evaluation.jpg";
import imgCertification from "../assets/images/certification.jpg";
import imgReco from "../assets/images/reco.jpg";
import imgNotification from "../assets/images/notification.jpg";
import imgApprenant from "../assets/images/apprenant.jpg";
import imgRh from "../assets/images/rh1.jpg";
import imgAdmin from "../assets/images/admin.jpg";

const css = `
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap');

.home { font-family: 'Outfit', 'Segoe UI', system-ui, sans-serif; color: #1e293b; scroll-behavior: smooth; }
.home * { box-sizing: border-box; }
.home a { text-decoration: none; }
.home .wrap { max-width: 1100px; margin: 0 auto; padding: 0 24px; }

/* Navbar */
.home-nav { position: sticky; top: 0; z-index: 50; background: #fff; box-shadow: 0 1px 0 #e2e8f0; }
.home-nav .wrap { display: flex; align-items: center; justify-content: space-between; height: 70px; }
.home-brand { display: flex; align-items: center; gap: 12px; font-size: 20px; font-weight: 600; color: #0f172a; }
.home-logo { width: 46px; height: 46px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 24px; background: linear-gradient(135deg, #e0e7ff, #ccfbf1); box-shadow: 0 4px 12px rgba(79,70,229,.2); }
.home-links { display: flex; gap: 32px; }
.home-links a { color: #475569; font-weight: 500; font-size: 15px; transition: color .2s; }
.home-links a:hover { color: #4f46e5; }
.home-actions { display: flex; gap: 12px; }

/* Boutons */
.home .btn { display: inline-flex; align-items: center; gap: 8px; padding: 11px 22px; border-radius: 10px; font-weight: 600; font-size: 15px; transition: transform .2s, box-shadow .2s; border: 1px solid transparent; }
.home .btn:hover { transform: translateY(-2px); }
.home .btn-accent { background: #14b8a6; color: #fff; box-shadow: 0 6px 18px rgba(20,184,166,.35); }
.home .btn-white { background: #fff; color: #0f172a; border-color: #e2e8f0; }
.home .btn-outline { color: #fff; border-color: rgba(255,255,255,.4); background: rgba(255,255,255,.06); }

/* Hero */
.home-hero { position: relative; text-align: center; color: #fff; padding: 130px 24px 120px; overflow: hidden;
  background:
    radial-gradient(circle at 20% 30%, rgba(99,102,241,.35), transparent 45%),
    radial-gradient(circle at 80% 70%, rgba(20,184,166,.25), transparent 45%),
    linear-gradient(135deg, #1e1b4b 0%, #312e81 55%, #1e3a5f 100%);
}
.home-badge { display: inline-flex; align-items: center; gap: 8px; padding: 7px 18px; border-radius: 999px; font-size: 14px; color: #5eead4; border: 1px solid rgba(94,234,212,.45); background: rgba(20,184,166,.12); margin-bottom: 24px; }
.home-hero h1 { margin: 0 0 12px; font-size: clamp(40px, 7vw, 64px); font-weight: 700; }
.home-hero .tagline { font-size: 20px; margin: 0 0 16px; opacity: .95; }
.home-hero .desc { max-width: 640px; margin: 0 auto 34px; font-size: 17px; line-height: 1.7; color: #cbd5e1; }
.home-hero .desc b { color: #fff; }
.home-hero .buttons { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; margin-bottom: 34px; }
.home-checks { display: flex; gap: 28px; justify-content: center; flex-wrap: wrap; font-size: 14px; color: #cbd5e1; }
.home-checks span::before { content: "✔"; color: #22c55e; margin-right: 8px; }

/* Sections */
.home-section { padding: 80px 0; }
.home-section.alt { background: #f1f5f9; }
.home-section h2 { text-align: center; font-size: 32px; margin: 0 0 10px; color: #0f172a; }
.home-section .sub { text-align: center; color: #64748b; max-width: 600px; margin: 0 auto 44px; line-height: 1.6; }
.home-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px; }
.home .card { background: #fff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; transition: transform .25s, box-shadow .25s; }
.home .card:hover { transform: translateY(-6px); box-shadow: 0 14px 30px rgba(79,70,229,.15); }

/* Image des cartes */
.home .card-img { height: 170px; position: relative; overflow: hidden; background: linear-gradient(135deg, #c7d2fe, #99f6e4); }
.home .card-img img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .4s; }
.home .card:hover .card-img img { transform: scale(1.06); }
.home .card-icon { position: absolute; left: 16px; bottom: -22px; width: 48px; height: 48px; display: flex; align-items: center; justify-content: center; font-size: 24px; background: #fff; border-radius: 14px; box-shadow: 0 6px 16px rgba(15,23,42,.15); z-index: 2; }
.home .card-body { padding: 34px 22px 24px; }
.home .card h3 { margin: 0 0 8px; font-size: 18px; color: #0f172a; }
.home .card p { margin: 0; color: #64748b; line-height: 1.6; font-size: 15px; }

/* À propos */
.home-about { max-width: 780px; margin: 0 auto; text-align: center; color: #475569; line-height: 1.8; font-size: 17px; }

/* Contact */
.home-contact { text-align: center; color: #fff; padding: 70px 24px; background: linear-gradient(135deg, #312e81, #4f46e5); }
.home-contact h2 { margin: 0 0 12px; font-size: 30px; }
.home-contact p { margin: 0 0 24px; color: #e0e7ff; }

/* Footer */
.home-footer { text-align: center; padding: 22px; background: #0f172a; color: #94a3b8; font-size: 14px; }

@media (max-width: 800px) {
  .home-links { display: none; }
  .home-brand span.name { display: none; }
}
`;

const fonctionnalites = [
  { icon: "📚", titre: "Catalogue de formations", texte: "Consultez les formations disponibles et demandez votre inscription.", image: imgFormation },
  { icon: "📈", titre: "Suivi de progression", texte: "Visualisez vos formations en cours et terminées.", image: imgProgression },
  { icon: "📝", titre: "Évaluations", texte: "QCM avec chronomètre et correction automatique, note sur 20.", image: imgEvaluation },
  { icon: "🏅", titre: "Certifications", texte: "Certificat PDF généré automatiquement après réussite.", image: imgCertification },
  { icon: "🤖", titre: "Recommandation", texte: "Des formations suggérées automatiquement selon votre profil.", image: imgReco },
  { icon: "🔔", titre: "Notifications", texte: "Restez informé des validations, évaluations et certificats.", image: imgNotification },
];

const roles = [
  { icon: "👨‍🎓", titre: "Apprenant", texte: "Suit ses formations, passe des évaluations et télécharge ses certificats.", image: imgApprenant },
  { icon: "👔", titre: "Responsable RH", texte: "Valide les inscriptions et suit la progression des équipes.", image: imgRh },
  { icon: "⚙️", titre: "Administrateur", texte: "Gère les comptes, les formations et les évaluations.", image: imgAdmin },
];

function CarteImage({ icon, titre, texte, image }) {
  return (
    <div className="card">
      <div className="card-img">
        <img src={image} alt={titre} loading="lazy" />
        <div className="card-icon">{icon}</div>
      </div>
      <div className="card-body">
        <h3>{titre}</h3>
        <p>{texte}</p>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <div className="home">
      <style>{css}</style>

      {/* Navbar */}
      <nav className="home-nav">
        <div className="wrap">
          <div className="home-brand">
            <div className="home-logo">🎓</div>
            <span className="name">SmartTrain</span>
          </div>

          <div className="home-links">
            <a href="#fonctionnalites">Fonctionnalités</a>
            <a href="#roles">Rôles</a>
            <a href="#contact">Contact</a>
          </div>

          <div className="home-actions">
            <Link to="/login" className="btn btn-white">Se connecter</Link>
            <Link to="/login" className="btn btn-accent">Créer un compte</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="home-hero">
        <div className="home-badge">⚡ Formation intelligente nouvelle génération</div>
        <h1>SmartTrain</h1>
        <p className="tagline">Formez vos équipes. Développez les talents.</p>
        <p className="desc">
          La plateforme de gestion intelligente de formation en entreprise :
          centralisez vos <b>formations</b>, vos <b>évaluations</b> et vos
          <b> certifications</b>, et laissez les recommandations vous faire
          gagner du temps au quotidien.
        </p>
        <div className="buttons">
          <Link to="/login" className="btn btn-accent">Commencer maintenant →</Link>
          <Link to="/login" className="btn btn-outline">Se connecter</Link>
        </div>
        <div className="home-checks">
          <span>Suivi en temps réel</span>
          <span>Recommandations intelligentes</span>
          <span>Accès sécurisé par rôle</span>
        </div>
      </section>

      {/* Fonctionnalités */}
      <section id="fonctionnalites" className="home-section">
        <div className="wrap">
          <h2>Fonctionnalités</h2>
          <p className="sub">Tout ce qu'il faut pour gérer la formation de vos employés.</p>
          <div className="home-grid">
            {fonctionnalites.map((f) => (
              <CarteImage key={f.titre} {...f} />
            ))}
          </div>
        </div>
      </section>

      {/* Rôles */}
      <section id="roles" className="home-section alt">
        <div className="wrap">
          <h2>Trois espaces, trois rôles</h2>
          <p className="sub">Chaque utilisateur accède à l'espace adapté à son rôle.</p>
          <div className="home-grid">
            {roles.map((r) => (
              <CarteImage key={r.titre} {...r} />
            ))}
          </div>
        </div>
      </section>

      {/* À propos du projet */}
      <section className="home-section">
        <div className="wrap">
          <h2>À propos du projet</h2>
          <p className="sub">Une solution pensée pour la formation en entreprise.</p>
          <p className="home-about">
            SmartTrain est une plateforme web de gestion intelligente de formation
            en entreprise. Elle centralise le catalogue des formations, le suivi de
            la progression, les évaluations avec correction automatique et la
            délivrance des certifications. Grâce à un module de recommandation, chaque
            employé reçoit des suggestions de formations adaptées à son profil.
          </p>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="home-contact">
        <h2>Prêt à commencer ?</h2>
        <p>Connectez-vous pour accéder à votre espace.</p>
        <Link to="/login" className="btn btn-accent">Se connecter</Link>
      </section>

      <footer className="home-footer">© 2026 SmartTrain — Tous droits réservés</footer>
    </div>
  );
}