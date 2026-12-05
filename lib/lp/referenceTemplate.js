import { DEFAULT_BOOKING_CONFIG, generateBookingFormHtml } from './blocks';

/**
 * Reference Landing Page blocks modeled after the Travel Agencies LP.
 * Each block is a standalone `.lp-section` that can be added, deleted,
 * reordered, or edited inside the GrapesJS LP Builder.
 */

const DISPLAY_FONT = "'Instrument Serif', Georgia, serif";
const BODY_FONT = "'Manrope', Inter, system-ui, sans-serif";

export const REFERENCE_LP_BLOCKS = [
  {
    id: 'ref-header',
    number: 101,
    name: 'Reference Header (Logo + Badge + CTA)',
    category: 'Reference',
    icon: 'PanelTop',
    description: 'Sticky glassmorphic header with logo, niche badge pill, and primary CTA button.',
    html: `
      <header class="lp-section ref-header" style="position:sticky; top:0; z-index:50; border-bottom:1px solid rgba(255,255,255,0.06); background:rgba(14,14,15,0.85); backdrop-filter:blur(16px); font-family:${BODY_FONT};">
        <div style="max-width:1152px; margin:0 auto; display:flex; align-items:center; justify-content:space-between; padding:12px 24px; gap:16px;">
          <a href="#" style="display:flex; align-items:center; text-decoration:none;">
            <img src="/assets/logo.png?v=2" alt="ScaleUp Elite Agency" style="height:32px; width:auto;" />
          </a>
          <div style="display:flex; align-items:center; gap:12px;">
            <span class="ref-hide-mobile" style="display:inline-flex; align-items:center; gap:6px; border-radius:999px; border:1px solid #2A2A2B; background:#1A1A1B; padding:5px 12px; font-size:12px; font-weight:500; color:#C9C7C2;">
              <span style="color:#C8A464;">✈</span> Pour agences de voyages
            </span>
            <a href="#booking-form" style="display:inline-flex; min-height:40px; align-items:center; gap:6px; border-radius:12px; background:#C2496B; padding:0 16px; font-size:13px; font-weight:600; color:#FFFFFF; text-decoration:none;">
              Démo gratuite →
            </a>
          </div>
        </div>
      </header>
    `,
  },
  {
    id: 'ref-hero',
    number: 102,
    name: 'Reference Hero (Headline + Phone Mockup)',
    category: 'Reference',
    icon: 'LayoutTemplate',
    description: '2-column hero with Instrument Serif headline, CTAs, trust list, and animated CRM phone mockup.',
    html: `
      <section class="lp-section ref-hero" style="position:relative; overflow:hidden; padding:88px 24px 80px; background:radial-gradient(ellipse 60% 45% at 50% 10%, rgba(194,73,107,0.16), #0E0E0F 70%); color:#F7F5F0; font-family:${BODY_FONT};">
        <div style="max-width:1152px; margin:0 auto; display:grid; grid-template-columns:repeat(auto-fit, minmax(300px, 1fr)); align-items:center; gap:48px;">
          <div>
            <h1 style="font-family:${DISPLAY_FONT}; font-size:clamp(2.5rem, 5.2vw, 4.4rem); font-weight:400; line-height:1.05; letter-spacing:-0.02em; margin:0;">
              Votre agence continue de vendre… <span style="color:#C2496B;">même quand vous dormez.</span>
            </h1>
            <p style="margin:20px 0 0; max-width:560px; font-size:17px; line-height:1.65; color:#C9C7C2;">
              Nous construisons le CRM et le site web de votre agence de voyages, taillés sur votre façon de travailler. Moins de papier, aucune relance oubliée, une agence ouverte 24h/24, 7j/7.
            </p>
            <div style="margin-top:32px; display:flex; flex-wrap:wrap; gap:12px;">
              <a href="#booking-form" style="display:inline-flex; min-height:52px; align-items:center; justify-content:center; gap:8px; border-radius:16px; background:#C2496B; padding:0 28px; font-size:15px; font-weight:600; color:#FFFFFF; text-decoration:none; box-shadow:0 10px 34px rgba(194,73,107,0.38);">
                Réserver ma démo gratuite →
              </a>
              <a href="#solution" style="display:inline-flex; min-height:52px; align-items:center; justify-content:center; border-radius:16px; border:1px solid #2A2A2B; background:#1A1A1B; padding:0 28px; font-size:15px; font-weight:500; color:#F7F5F0; text-decoration:none;">
                Voir comment ça marche
              </a>
            </div>
            <ul style="margin:28px 0 0; padding:0; list-style:none; display:flex; flex-wrap:wrap; gap:12px 22px; font-size:13px; color:#C9C7C2;">
              <li style="display:inline-flex; align-items:center; gap:6px;"><span style="color:#C8A464;">✓</span> 15 minutes</li>
              <li style="display:inline-flex; align-items:center; gap:6px;"><span style="color:#C8A464;">✓</span> Gratuit</li>
              <li style="display:inline-flex; align-items:center; gap:6px;"><span style="color:#C8A464;">✓</span> Sans engagement</li>
            </ul>
          </div>

          <div style="width:100%; max-width:310px; margin:0 auto;">
            <div style="border-radius:42px; border:1px solid rgba(255,255,255,0.1); background:#141415; padding:12px; box-shadow:0 30px 90px rgba(194,73,107,0.28);">
              <div style="border-radius:32px; background:#0E0E0F; padding:16px;">
                <div style="width:64px; height:6px; border-radius:999px; background:#2A2A2B; margin:0 auto 16px;"></div>
                <p style="margin:0; font-size:13px; font-weight:600; color:#F7F5F0;">Pipeline du jour</p>
                <p style="margin:2px 0 0; font-size:11px; color:#6B6A67;">Exemple d’écran de votre CRM</p>

                <div class="toast-in" style="margin-top:16px; display:flex; align-items:flex-start; gap:10px; border-radius:16px; border:1px solid rgba(200,164,100,0.3); background:rgba(200,164,100,0.1); padding:12px;">
                  <span style="color:#C8A464; font-size:14px; line-height:1;">🔔</span>
                  <div>
                    <p style="margin:0; font-size:12px; font-weight:600; color:#F7F5F0;">23h47 · Nouvelle demande</p>
                    <p style="margin:3px 0 0; font-size:11px; line-height:1.4; color:#C9C7C2;">Reçue via votre site. Destination, dates et budget déjà notés.</p>
                  </div>
                </div>

                <ul style="margin:12px 0 0; padding:0; list-style:none; display:flex; flex-direction:column; gap:8px;">
                  <li class="row-in" style="display:flex; align-items:center; justify-content:space-between; border-radius:12px; border:1px solid #2A2A2B; background:#1A1A1B; padding:10px 12px;">
                    <span style="font-size:12px; color:#F7F5F0;">Omra · 6 personnes</span>
                    <span style="display:inline-flex; align-items:center; gap:6px; font-size:11px; color:#C9C7C2;"><span style="width:6px; height:6px; border-radius:999px; background:#C2496B;"></span> Nouveau</span>
                  </li>
                  <li class="row-in" style="display:flex; align-items:center; justify-content:space-between; border-radius:12px; border:1px solid #2A2A2B; background:#1A1A1B; padding:10px 12px;">
                    <span style="font-size:12px; color:#F7F5F0;">Istanbul · 2 personnes</span>
                    <span style="display:inline-flex; align-items:center; gap:6px; font-size:11px; color:#C9C7C2;"><span style="width:6px; height:6px; border-radius:999px; background:#C8A464;"></span> Devis envoyé</span>
                  </li>
                  <li class="row-in" style="display:flex; align-items:center; justify-content:space-between; border-radius:12px; border:1px solid #2A2A2B; background:#1A1A1B; padding:10px 12px;">
                    <span style="font-size:12px; color:#F7F5F0;">Andalousie · 12 personnes</span>
                    <span style="display:inline-flex; align-items:center; gap:6px; font-size:11px; color:#C9C7C2;"><span style="width:6px; height:6px; border-radius:999px; background:#10B981;"></span> Acompte reçu</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    `,
  },
  {
    id: 'ref-problem',
    number: 103,
    name: 'Reference Problem (4 Pain Cards)',
    category: 'Reference',
    icon: 'Target',
    description: '4 daily pain-point cards in a responsive grid.',
    html: `
      <section class="lp-section ref-problem" style="border-top:1px solid #2A2A2B; border-bottom:1px solid #2A2A2B; background:rgba(26,26,27,0.4); padding:72px 24px; color:#F7F5F0; font-family:${BODY_FONT};">
        <div style="max-width:1152px; margin:0 auto;">
          <div style="max-width:672px; margin:0 auto; text-align:center;">
            <h2 style="font-family:${DISPLAY_FONT}; font-size:clamp(2rem, 4vw, 3rem); font-weight:400; letter-spacing:-0.01em; margin:0;">
              Vous reconnaissez cette journée ?
            </h2>
            <p style="margin:12px 0 0; font-size:15px; line-height:1.65; color:#C9C7C2;">
              Ce n’est pas un problème de travail : vous travaillez déjà beaucoup. C’est un problème d’outils. Ils ne parlent pas entre eux, et c’est vous qui faites le lien, chaque jour.
            </p>
          </div>
          <div style="margin-top:40px; display:grid; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:16px;">
            <article style="border-radius:24px; border:1px solid #2A2A2B; background:#0E0E0F; padding:24px;">
              <div style="color:#C2496B; font-size:18px;">💬</div>
              <h3 style="margin:16px 0 0; font-size:18px; font-weight:600; color:#F7F5F0;">Le message de 22h</h3>
              <p style="margin:8px 0 0; font-size:14px; line-height:1.6; color:#C9C7C2;">Un client vous écrit le soir. Vous répondez le lendemain. Il a déjà reçu un devis ailleurs.</p>
            </article>
            <article style="border-radius:24px; border:1px solid #2A2A2B; background:#0E0E0F; padding:24px;">
              <div style="color:#C2496B; font-size:18px;">📄</div>
              <h3 style="margin:16px 0 0; font-size:18px; font-weight:600; color:#F7F5F0;">Des infos partout</h3>
              <p style="margin:8px 0 0; font-size:14px; line-height:1.6; color:#C9C7C2;">Dossiers dans un classeur, prix dans Excel, contacts dans votre téléphone. Rien n’est au même endroit.</p>
            </article>
            <article style="border-radius:24px; border:1px solid #2A2A2B; background:#0E0E0F; padding:24px;">
              <div style="color:#C2496B; font-size:18px;">⏱️</div>
              <h3 style="margin:16px 0 0; font-size:18px; font-weight:600; color:#F7F5F0;">Le client qui attend</h3>
              <p style="margin:8px 0 0; font-size:14px; line-height:1.6; color:#C9C7C2;">Vous cherchez un passeport, un paiement ou une date de départ pendant qu’il patiente au comptoir.</p>
            </article>
            <article style="border-radius:24px; border:1px solid #2A2A2B; background:#0E0E0F; padding:24px;">
              <div style="color:#C2496B; font-size:18px;">🔔</div>
              <h3 style="margin:16px 0 0; font-size:18px; font-weight:600; color:#F7F5F0;">Le devis oublié</h3>
              <p style="margin:8px 0 0; font-size:14px; line-height:1.6; color:#C9C7C2;">Un devis envoyé n’est jamais relancé. Personne ne sait s’il est perdu ou juste oublié.</p>
            </article>
          </div>
        </div>
      </section>
    `,
  },
  {
    id: 'ref-solution',
    number: 104,
    name: 'Reference Solution (Custom System Grid)',
    category: 'Reference',
    icon: 'Sparkles',
    description: 'Featured hero-card + feature grid explaining the custom CRM & website.',
    html: `
      <section id="solution" class="lp-section ref-solution" style="padding:80px 24px; background:#0E0E0F; color:#F7F5F0; font-family:${BODY_FONT};">
        <div style="max-width:1152px; margin:0 auto;">
          <div style="max-width:672px; margin:0 auto; text-align:center;">
            <h2 style="font-family:${DISPLAY_FONT}; font-size:clamp(2rem, 4vw, 3rem); font-weight:400; letter-spacing:-0.01em; margin:0;">
              Un seul système, construit pour votre agence.
            </h2>
            <p style="margin:12px 0 0; font-size:15px; line-height:1.65; color:#C9C7C2;">
              Pas un logiciel générique avec 200 boutons dont vous n’utiliserez que 5. Nous étudions votre workflow, de la première demande jusqu’au retour de voyage, puis nous construisons le système autour.
            </p>
          </div>

          <div style="margin-top:40px; display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:16px;">
            <div style="grid-column:1 / -1; display:flex; gap:16px; border-radius:24px; border:1px solid rgba(194,73,107,0.4); background:linear-gradient(135deg, rgba(194,73,107,0.16), rgba(26,26,27,0.65)); padding:28px;">
              <div style="display:flex; width:44px; height:44px; flex-shrink:0; align-items:center; justify-content:center; border-radius:12px; border:1px solid rgba(194,73,107,0.3); background:rgba(194,73,107,0.12); color:#C2496B; font-size:18px;">👥</div>
              <div>
                <h3 style="margin:0; font-size:20px; font-weight:600; color:#F7F5F0;">Un CRM sur mesure</h3>
                <p style="margin:6px 0 0; font-size:14px; line-height:1.65; color:#C9C7C2;">Chaque client, devis, dossier et paiement au même endroit. Vous retrouvez n’importe quelle information en quelques secondes.</p>
              </div>
            </div>
            <div style="display:flex; gap:16px; border-radius:24px; border:1px solid #2A2A2B; background:rgba(26,26,27,0.6); padding:24px;">
              <div style="display:flex; width:44px; height:44px; flex-shrink:0; align-items:center; justify-content:center; border-radius:12px; border:1px solid rgba(194,73,107,0.3); background:rgba(194,73,107,0.12); color:#C2496B; font-size:18px;">🌐</div>
              <div>
                <h3 style="margin:0; font-size:16px; font-weight:600; color:#F7F5F0;">Un site qui travaille 24h/24</h3>
                <p style="margin:6px 0 0; font-size:14px; line-height:1.65; color:#C9C7C2;">Vos offres sont visibles en permanence. Le client envoie sa demande à toute heure et elle arrive directement dans votre CRM.</p>
              </div>
            </div>
            <div style="display:flex; gap:16px; border-radius:24px; border:1px solid #2A2A2B; background:rgba(26,26,27,0.6); padding:24px;">
              <div style="display:flex; width:44px; height:44px; flex-shrink:0; align-items:center; justify-content:center; border-radius:12px; border:1px solid rgba(194,73,107,0.3); background:rgba(194,73,107,0.12); color:#C2496B; font-size:18px;">📅</div>
              <div>
                <h3 style="margin:0; font-size:16px; font-weight:600; color:#F7F5F0;">Des relances automatiques</h3>
                <p style="margin:6px 0 0; font-size:14px; line-height:1.65; color:#C9C7C2;">Chaque devis en attente est suivi. Vous voyez qui relancer, et quand.</p>
              </div>
            </div>
            <div style="display:flex; gap:16px; border-radius:24px; border:1px solid #2A2A2B; background:rgba(26,26,27,0.6); padding:24px;">
              <div style="display:flex; width:44px; height:44px; flex-shrink:0; align-items:center; justify-content:center; border-radius:12px; border:1px solid rgba(194,73,107,0.3); background:rgba(194,73,107,0.12); color:#C2496B; font-size:18px;">⏱️</div>
              <div>
                <h3 style="margin:0; font-size:16px; font-weight:600; color:#F7F5F0;">Du temps récupéré</h3>
                <p style="margin:6px 0 0; font-size:14px; line-height:1.65; color:#C9C7C2;">Moins de saisie, moins de recherche, moins de messages à retaper. Vous gardez votre énergie pour conclure.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    `,
  },
  {
    id: 'ref-steps',
    number: 105,
    name: 'Reference Steps (3-Step Timeline)',
    category: 'Reference',
    icon: 'Ruler',
    description: 'Numbered vertical timeline showing how the 15-min demo process works.',
    html: `
      <section class="lp-section ref-steps" style="border-top:1px solid #2A2A2B; background:rgba(26,26,27,0.3); padding:72px 24px; color:#F7F5F0; font-family:${BODY_FONT};">
        <div style="max-width:768px; margin:0 auto;">
          <h2 style="font-family:${DISPLAY_FONT}; text-align:center; font-size:clamp(2rem, 4vw, 3rem); font-weight:400; letter-spacing:-0.01em; margin:0;">
            Comment ça se passe
          </h2>
          <ol style="position:relative; margin:40px 0 0 18px; padding:0 0 0 32px; list-style:none; border-left:1px solid #2A2A2B; display:flex; flex-direction:column; gap:32px;">
            <li style="position:relative;">
              <span style="position:absolute; left:-50px; top:0; display:flex; width:36px; height:36px; align-items:center; justify-content:center; border-radius:999px; border:1px solid rgba(194,73,107,0.4); background:#0E0E0F; font-size:14px; font-weight:600; color:#C2496B;">1</span>
              <h3 style="margin:0; font-size:17px; font-weight:600; color:#F7F5F0;">Vous réservez la démo</h3>
              <p style="margin:4px 0 0; font-size:14px; line-height:1.65; color:#C9C7C2;">15 minutes, en visio ou par téléphone, au créneau qui vous arrange.</p>
            </li>
            <li style="position:relative;">
              <span style="position:absolute; left:-50px; top:0; display:flex; width:36px; height:36px; align-items:center; justify-content:center; border-radius:999px; border:1px solid rgba(194,73,107,0.4); background:#0E0E0F; font-size:14px; font-weight:600; color:#C2496B;">2</span>
              <h3 style="margin:0; font-size:17px; font-weight:600; color:#F7F5F0;">Nous regardons votre façon de travailler</h3>
              <p style="margin:4px 0 0; font-size:14px; line-height:1.65; color:#C9C7C2;">Ensemble, nous repérons où votre agence perd du temps et des clients.</p>
            </li>
            <li style="position:relative;">
              <span style="position:absolute; left:-50px; top:0; display:flex; width:36px; height:36px; align-items:center; justify-content:center; border-radius:999px; border:1px solid rgba(194,73,107,0.4); background:#0E0E0F; font-size:14px; font-weight:600; color:#C2496B;">3</span>
              <h3 style="margin:0; font-size:17px; font-weight:600; color:#F7F5F0;">Vous voyez votre futur système</h3>
              <p style="margin:4px 0 0; font-size:14px; line-height:1.65; color:#C9C7C2;">Nous vous montrons ce que nous construirions pour vous. Vous décidez ensuite, sans pression.</p>
            </li>
          </ol>
        </div>
      </section>
    `,
  },
  {
    id: 'ref-faq',
    number: 106,
    name: 'Reference FAQ (Accordion + CTA)',
    category: 'Reference',
    icon: 'HelpCircle',
    description: 'Expandable French FAQ objection-handling cards with bottom CTA button.',
    html: `
      <section class="lp-section ref-faq" style="border-top:1px solid #2A2A2B; padding:72px 24px; background:#0E0E0F; color:#F7F5F0; font-family:${BODY_FONT};">
        <div style="max-width:768px; margin:0 auto;">
          <h2 style="font-family:${DISPLAY_FONT}; text-align:center; font-size:clamp(2rem, 4vw, 3rem); font-weight:400; letter-spacing:-0.01em; margin:0;">
            Les questions que vous vous posez
          </h2>
          <div style="margin-top:40px; display:flex; flex-direction:column; gap:12px;">
            <details style="border-radius:16px; border:1px solid #2A2A2B; background:rgba(26,26,27,0.5);">
              <summary style="display:flex; min-height:56px; cursor:pointer; align-items:center; justify-content:space-between; gap:16px; padding:16px 20px; font-size:15px; font-weight:600; color:#F7F5F0;">
                « Je n’ai pas le temps de changer de système. »
                <span style="color:#C2496B; font-size:20px; font-weight:400;">+</span>
              </summary>
              <p style="margin:0; padding:0 20px 20px; font-size:14px; line-height:1.65; color:#C9C7C2;">Vous n’avez rien à apprendre seul. Nous construisons le système autour de vos habitudes, pas l’inverse.</p>
            </details>
            <details style="border-radius:16px; border:1px solid #2A2A2B; background:rgba(26,26,27,0.5);">
              <summary style="display:flex; min-height:56px; cursor:pointer; align-items:center; justify-content:space-between; gap:16px; padding:16px 20px; font-size:15px; font-weight:600; color:#F7F5F0;">
                « Ça doit être compliqué à utiliser. »
                <span style="color:#C2496B; font-size:20px; font-weight:400;">+</span>
              </summary>
              <p style="margin:0; padding:0 20px 20px; font-size:14px; line-height:1.65; color:#C9C7C2;">Si vous savez utiliser WhatsApp, vous saurez utiliser votre système. Nous le concevons pour qu’il reste simple.</p>
            </details>
            <details style="border-radius:16px; border:1px solid #2A2A2B; background:rgba(26,26,27,0.5);">
              <summary style="display:flex; min-height:56px; cursor:pointer; align-items:center; justify-content:space-between; gap:16px; padding:16px 20px; font-size:15px; font-weight:600; color:#F7F5F0;">
                « Mon agence est trop petite pour ça. »
                <span style="color:#C2496B; font-size:20px; font-weight:400;">+</span>
              </summary>
              <p style="margin:0; padding:0 20px 20px; font-size:14px; line-height:1.65; color:#C9C7C2;">C’est dans les petites équipes qu’un oubli coûte le plus cher. Un seul client perdu pèse déjà sur le mois.</p>
            </details>
            <details style="border-radius:16px; border:1px solid #2A2A2B; background:rgba(26,26,27,0.5);">
              <summary style="display:flex; min-height:56px; cursor:pointer; align-items:center; justify-content:space-between; gap:16px; padding:16px 20px; font-size:15px; font-weight:600; color:#F7F5F0;">
                « Et si ça ne me convient pas ? »
                <span style="color:#C2496B; font-size:20px; font-weight:400;">+</span>
              </summary>
              <p style="margin:0; padding:0 20px 20px; font-size:14px; line-height:1.65; color:#C9C7C2;">La démo est gratuite et sans engagement. Vous voyez avant de décider quoi que ce soit.</p>
            </details>
          </div>

          <div style="margin-top:40px; text-align:center;">
            <a href="#booking-form" style="display:inline-flex; min-height:52px; align-items:center; justify-content:center; gap:8px; border-radius:16px; background:#C2496B; padding:0 28px; font-size:15px; font-weight:600; color:#FFFFFF; text-decoration:none; box-shadow:0 10px 34px rgba(194,73,107,0.38);">
              Réserver ma démo gratuite →
            </a>
          </div>
        </div>
      </section>
    `,
  },
  {
    id: 'ref-footer',
    number: 107,
    name: 'Reference Footer',
    category: 'Reference',
    icon: 'FileText',
    description: 'Minimal dark footer with copyright.',
    html: `
      <footer class="lp-section ref-footer" style="border-top:1px solid #2A2A2B; padding:32px 24px; text-align:center; font-size:12px; color:#6B6A67; background:#0E0E0F; font-family:${BODY_FONT};">
        <div style="max-width:1152px; margin:0 auto;">
          © 2026 ScaleUp Elite Agency. Des systèmes sur mesure pour les agences de voyages.
        </div>
      </footer>
    `,
  },
];

export const REFERENCE_BOOKING_CONFIG = {
  ...DEFAULT_BOOKING_CONFIG,
  badge: 'Démo gratuite · 15 minutes',
  title: 'Chaque jour sans système, c’est un devis oublié.',
  subtitle:
    'Indiquez votre nom, votre numéro et le nom de votre agence, puis choisissez un créneau dans notre calendrier.',
  buttonText: 'Réserver ma démo gratuite →',
  redirectUrl: '/thank-you',
  showCalendar: true,
  fields: [
    {
      name: 'full_name',
      label: 'Votre nom complet',
      type: 'text',
      placeholder: 'ex. Karim Bennani',
      required: true,
      enabled: true,
    },
    {
      name: 'phone',
      label: 'Téléphone / WhatsApp',
      type: 'tel',
      placeholder: 'ex. +212 6 12 34 56 78',
      required: true,
      enabled: true,
    },
    {
      name: 'business_name',
      label: 'Nom de votre agence',
      type: 'text',
      placeholder: 'ex. Atlas Horizon Travel',
      required: true,
      enabled: true,
    },
    {
      name: 'email',
      label: 'Email (Optionnel)',
      type: 'email',
      placeholder: 'vous@agence.com',
      required: false,
      enabled: false,
    },
    {
      name: 'city',
      label: 'Ville',
      type: 'text',
      placeholder: 'Casablanca, Marrakech...',
      required: false,
      enabled: false,
    },
    {
      name: 'notes',
      label: 'Notes',
      type: 'textarea',
      placeholder: 'Précisions utiles...',
      required: false,
      enabled: false,
    },
  ],
};

export function getReferenceLpHtml(bookingConfig = REFERENCE_BOOKING_CONFIG) {
  const byId = Object.fromEntries(REFERENCE_LP_BLOCKS.map((b) => [b.id, b.html]));
  return [
    byId['ref-header'],
    byId['ref-hero'],
    byId['ref-problem'],
    byId['ref-solution'],
    byId['ref-steps'],
    generateBookingFormHtml(bookingConfig),
    byId['ref-faq'],
    byId['ref-footer'],
  ].join('\n');
}
