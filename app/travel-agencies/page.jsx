import Link from 'next/link';
import { Instrument_Serif, Manrope } from 'next/font/google';
import {
  ArrowRight,
  Bell,
  CalendarCheck,
  CheckCircle2,
  Clock,
  FileText,
  Globe2,
  MessageSquareText,
  Plane,
  Plus,
  ShieldCheck,
  Users,
} from 'lucide-react';
import TravelDemoBookingForm from '@/components/travel-agencies/TravelDemoBookingForm';

const display = Instrument_Serif({ subsets: ['latin'], weight: '400', display: 'swap' });
const body = Manrope({ subsets: ['latin'], display: 'swap' });

export const metadata = {
  title: 'Démo gratuite pour agences de voyages | ScaleUp Elite Agency',
  description:
    'Un CRM et un site web sur mesure pour votre agence de voyages : moins de papier, aucune relance oubliée, une agence ouverte 24h/24. Réservez votre démo gratuite de 15 minutes.',
};

const PAIN_POINTS = [
  {
    icon: MessageSquareText,
    title: 'Le message de 22h',
    description:
      'Un client vous écrit le soir. Vous répondez le lendemain. Il a déjà reçu un devis ailleurs.',
  },
  {
    icon: FileText,
    title: 'Des infos partout',
    description:
      'Dossiers dans un classeur, prix dans Excel, contacts dans votre téléphone. Rien n’est au même endroit.',
  },
  {
    icon: Clock,
    title: 'Le client qui attend',
    description:
      'Vous cherchez un passeport, un paiement ou une date de départ pendant qu’il patiente au comptoir.',
  },
  {
    icon: Bell,
    title: 'Le devis oublié',
    description:
      'Un devis envoyé n’est jamais relancé. Personne ne sait s’il est perdu ou juste oublié.',
  },
];

const FEATURES = [
  {
    icon: Users,
    title: 'Un CRM sur mesure',
    description:
      'Chaque client, devis, dossier et paiement au même endroit. Vous retrouvez n’importe quelle information en quelques secondes.',
  },
  {
    icon: Globe2,
    title: 'Un site qui travaille 24h/24',
    description:
      'Vos offres sont visibles en permanence. Le client envoie sa demande à toute heure et elle arrive directement dans votre CRM.',
  },
  {
    icon: CalendarCheck,
    title: 'Des relances automatiques',
    description:
      'Chaque devis en attente est suivi. Vous voyez qui relancer, et quand.',
  },
  {
    icon: Clock,
    title: 'Du temps récupéré',
    description:
      'Moins de saisie, moins de recherche, moins de messages à retaper. Vous gardez votre énergie pour conclure.',
  },
];

const STEPS = [
  {
    title: 'Vous réservez la démo',
    description: '15 minutes, en visio ou par téléphone, au créneau qui vous arrange.',
  },
  {
    title: 'Nous regardons votre façon de travailler',
    description: 'Ensemble, nous repérons où votre agence perd du temps et des clients.',
  },
  {
    title: 'Vous voyez votre futur système',
    description: 'Nous vous montrons ce que nous construirions pour vous. Vous décidez ensuite, sans pression.',
  },
];

const FAQS = [
  {
    q: '« Je n’ai pas le temps de changer de système. »',
    a: 'Vous n’avez rien à apprendre seul. Nous construisons le système autour de vos habitudes, pas l’inverse.',
  },
  {
    q: '« Ça doit être compliqué à utiliser. »',
    a: 'Si vous savez utiliser WhatsApp, vous saurez utiliser votre système. Nous le concevons pour qu’il reste simple.',
  },
  {
    q: '« Mon agence est trop petite pour ça. »',
    a: 'C’est dans les petites équipes qu’un oubli coûte le plus cher. Un seul client perdu pèse déjà sur le mois.',
  },
  {
    q: '« Et si ça ne me convient pas ? »',
    a: 'La démo est gratuite et sans engagement. Vous voyez avant de décider quoi que ce soit.',
  },
];

const CTA_PRIMARY =
  'inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-[#C2496B] px-7 text-[15px] font-semibold text-white shadow-[0_10px_34px_rgba(194,73,107,0.38)] transition active:scale-[0.98] hover:bg-[#a83c5c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A464]';

export default function TravelAgenciesLandingPage() {
  return (
    <div
      className={`${body.className} min-h-screen scroll-smooth bg-[#0E0E0F] pb-[calc(5.5rem+env(safe-area-inset-bottom))] text-[#F7F5F0] antialiased md:pb-0`}
    >
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          @keyframes toast-in { 0% { opacity: 0; transform: translateY(14px) scale(.96); } 100% { opacity: 1; transform: none; } }
          @keyframes row-in { 0% { opacity: 0; transform: translateX(-10px); } 100% { opacity: 1; transform: none; } }
          .toast-in { animation: toast-in .6s .5s cubic-bezier(.2,.8,.2,1) both; }
          .row-in { animation: row-in .5s cubic-bezier(.2,.8,.2,1) both; }
        }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { scrollbar-width: none; }
        details > summary { list-style: none; }
        details > summary::-webkit-details-marker { display: none; }
      `}</style>

      {/* ═══ EN-TÊTE ═══ */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.06] bg-[#0E0E0F]/80 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-8">
          <Link href="/" className="flex items-center">
            <img src="/assets/logo.png?v=2" alt="ScaleUp Elite Agency" className="h-8 w-auto" />
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 rounded-full border border-[#2A2A2B] bg-[#1A1A1B] px-3 py-1 text-[12px] font-medium text-[#C9C7C2] sm:inline-flex">
              <Plane className="h-3 w-3 text-[#C8A464]" /> Pour agences de voyages
            </span>
            <a
              href="#demo-booking"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#C2496B] px-4 text-[13px] font-semibold text-white transition active:scale-[0.97] hover:bg-[#a83c5c]"
            >
              Démo gratuite <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </header>

      {/* ═══ HERO ═══ */}
      <section className="relative overflow-hidden pb-16 pt-28 sm:pb-24 sm:pt-36">
        <div className="pointer-events-none absolute left-1/2 top-20 h-[460px] w-[460px] -translate-x-1/2 rounded-full bg-[#C2496B]/15 blur-[120px] sm:w-[720px]" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-8">
          <div className="text-center lg:text-left">
            <h1
              className={`${display.className} text-[2.6rem] leading-[1.05] tracking-tight text-balance sm:text-6xl lg:text-7xl`}
            >
              Votre agence continue de vendre…{' '}
              <span className="text-[#C2496B]">même quand vous dormez.</span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#C9C7C2] sm:text-lg lg:mx-0">
              Nous construisons le CRM et le site web de votre agence de voyages, taillés sur
              votre façon de travailler. Moins de papier, aucune relance oubliée, une agence
              ouverte 24h/24, 7j/7.
            </p>

            <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <a href="#demo-booking" className={CTA_PRIMARY}>
                Réserver ma démo gratuite <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#solution"
                className="inline-flex min-h-[52px] items-center justify-center rounded-2xl border border-[#2A2A2B] bg-[#1A1A1B] px-7 text-[15px] font-medium text-[#F7F5F0] transition active:scale-[0.98] hover:border-[#6B6A67]"
              >
                Voir comment ça marche
              </a>
            </div>

            <ul className="mt-7 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[13px] text-[#C9C7C2] lg:justify-start">
              {['15 minutes', 'Gratuit', 'Sans engagement'].map((t) => (
                <li key={t} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#C8A464]" /> {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Maquette téléphone : le CRM qui travaille la nuit */}
          <div className="relative mx-auto w-full max-w-[300px]">
            <div className="rounded-[2.6rem] border border-white/10 bg-[#141415] p-3 shadow-[0_30px_90px_rgba(194,73,107,0.28)]">
              <div className="rounded-[2rem] bg-[#0E0E0F] p-4">
                <div className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-[#2A2A2B]" />
                <p className="text-[13px] font-semibold">Pipeline du jour</p>
                <p className="text-[11px] text-[#6B6A67]">Exemple d’écran de votre CRM</p>

                <div className="toast-in mt-4 flex items-start gap-3 rounded-2xl border border-[#C8A464]/30 bg-[#C8A464]/10 p-3">
                  <Bell className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A464]" />
                  <div>
                    <p className="text-[12px] font-semibold">23h47 · Nouvelle demande</p>
                    <p className="text-[11px] leading-snug text-[#C9C7C2]">
                      Reçue via votre site. Destination, dates et budget déjà notés.
                    </p>
                  </div>
                </div>

                <ul className="mt-3 space-y-2">
                  {[
                    { t: 'Omra · 6 personnes', s: 'Nouveau', c: 'bg-[#C2496B]' },
                    { t: 'Istanbul · 2 personnes', s: 'Devis envoyé', c: 'bg-[#C8A464]' },
                    { t: 'Andalousie · 12 personnes', s: 'Acompte reçu', c: 'bg-emerald-500' },
                  ].map((r, i) => (
                    <li
                      key={r.t}
                      style={{ animationDelay: `${0.9 + i * 0.15}s` }}
                      className="row-in flex items-center justify-between rounded-xl border border-[#2A2A2B] bg-[#1A1A1B] px-3 py-2.5"
                    >
                      <span className="text-[12px]">{r.t}</span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-[#C9C7C2]">
                        <span className={`h-1.5 w-1.5 rounded-full ${r.c}`} /> {r.s}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ PROBLÈME ═══ */}
      <section className="border-y border-[#2A2A2B] bg-[#1A1A1B]/40 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl px-5 text-center sm:px-8">
            <h2 className={`${display.className} text-3xl tracking-tight text-balance sm:text-5xl`}>
              Vous reconnaissez cette journée ?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#C9C7C2] sm:text-base">
              Ce n’est pas un problème de travail : vous travaillez déjà beaucoup. C’est un
              problème d’outils. Ils ne parlent pas entre eux, et c’est vous qui faites le lien,
              chaque jour.
            </p>
          </div>

          {/* Carrousel à glisser sur mobile, grille sur desktop */}
          <div className="no-scrollbar -mb-2 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:px-8 md:grid md:grid-cols-2 md:overflow-visible lg:grid-cols-4">
            {PAIN_POINTS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="w-[78%] shrink-0 snap-center rounded-3xl border border-[#2A2A2B] bg-[#0E0E0F] p-6 md:w-auto"
                >
                  <Icon className="h-5 w-5 text-[#C2496B]" />
                  <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#C9C7C2]">{item.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══ SOLUTION ═══ */}
      <section id="solution" className="scroll-mt-20 py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className={`${display.className} text-3xl tracking-tight text-balance sm:text-5xl`}>
              Un seul système, construit pour votre agence.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#C9C7C2] sm:text-base">
              Pas un logiciel générique avec 200 boutons dont vous n’utiliserez que 5. Nous
              étudions votre workflow, de la première demande jusqu’au retour de voyage, puis nous
              construisons le système autour.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {FEATURES.map((item, i) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className={`flex gap-4 rounded-3xl border p-6 ${
                    i === 0
                      ? 'border-[#C2496B]/40 bg-gradient-to-br from-[#C2496B]/15 to-[#1A1A1B]/60 sm:col-span-2 sm:p-8'
                      : 'border-[#2A2A2B] bg-[#1A1A1B]/60'
                  }`}
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#C2496B]/30 bg-[#C2496B]/10 text-[#C2496B]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className={`font-semibold ${i === 0 ? 'text-lg sm:text-xl' : 'text-base'}`}>
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#C9C7C2]">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* PREUVE : ajoutez ici un témoignage ou un cas client réel quand vous en avez un */}
        </div>
      </section>

      {/* ═══ ÉTAPES ═══ */}
      <section className="border-t border-[#2A2A2B] bg-[#1A1A1B]/30 py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <h2 className={`${display.className} text-center text-3xl tracking-tight sm:text-5xl`}>
            Comment ça se passe
          </h2>
          <ol className="relative mt-10 space-y-8 border-l border-[#2A2A2B] pl-8">
            {STEPS.map((step, i) => (
              <li key={step.title} className="relative">
                <span className="absolute -left-[3.15rem] flex h-9 w-9 items-center justify-center rounded-full border border-[#C2496B]/40 bg-[#0E0E0F] text-sm font-semibold text-[#C2496B]">
                  {i + 1}
                </span>
                <h3 className="text-base font-semibold sm:text-lg">{step.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#C9C7C2]">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ═══ RÉSERVATION ═══ */}
      <section
        id="demo-booking"
        className="relative scroll-mt-16 border-t border-[#2A2A2B] py-16 sm:py-24"
      >
        <div className="pointer-events-none absolute right-0 top-1/3 h-96 w-96 rounded-full bg-[#C2496B]/10 blur-[130px]" />

        <div className="relative mx-auto grid max-w-6xl items-start gap-10 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5 lg:pt-6">
            <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#C2496B]">
              <Clock className="h-4 w-4" /> Démo gratuite de 15 minutes
            </span>
            <h2 className={`${display.className} mt-3 text-4xl leading-[1.05] tracking-tight text-balance sm:text-5xl`}>
              Chaque jour sans système, c’est un devis oublié.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#C9C7C2] sm:text-base">
              Indiquez votre nom, votre numéro et le nom de votre agence, puis choisissez un
              créneau dans notre calendrier. Vous recevez une confirmation immédiate.
            </p>

            <div className="mt-7 space-y-4 border-t border-[#2A2A2B] pt-6">
              {[
                ['Démo en direct', 'Vous voyez le parcours d’une demande client, de la réception à l’acompte.'],
                ['Analyse de votre agence', 'Nous repérons où WhatsApp, papier et Excel vous font perdre des clients.'],
                ['Plan de lancement', 'Vous savez ce que nous construirions pour vous, et en combien de temps.'],
              ].map(([t, d]) => (
                <div key={t} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A464]" />
                  <p className="text-sm text-[#C9C7C2]">
                    <strong className="text-[#F7F5F0]">{t} :</strong> {d}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-7 flex items-center gap-3 rounded-2xl border border-[#2A2A2B] bg-[#0E0E0F] p-4">
              <ShieldCheck className="h-5 w-5 shrink-0 text-[#C8A464]" />
              <p className="text-xs leading-relaxed text-[#C9C7C2]">
                Seuls les créneaux réellement disponibles sont affichés. Dès que vous réservez, votre
                créneau est bloqué : aucun double rendez-vous.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <TravelDemoBookingForm />
          </div>
        </div>
      </section>

      {/* ═══ QUESTIONS ═══ */}
      <section className="border-t border-[#2A2A2B] py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <h2 className={`${display.className} text-center text-3xl tracking-tight sm:text-5xl`}>
            Les questions que vous vous posez
          </h2>
          <div className="mt-10 space-y-3">
            {FAQS.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-2xl border border-[#2A2A2B] bg-[#1A1A1B]/50 open:border-[#C2496B]/40"
              >
                <summary className="flex min-h-[56px] cursor-pointer items-center justify-between gap-4 px-5 py-4 text-sm font-semibold sm:text-base">
                  {faq.q}
                  <Plus className="h-5 w-5 shrink-0 text-[#C2496B] transition-transform group-open:rotate-45" />
                </summary>
                <p className="px-5 pb-5 text-sm leading-relaxed text-[#C9C7C2]">{faq.a}</p>
              </details>
            ))}
          </div>

          <div className="mt-10 text-center">
            <a href="#demo-booking" className={`${CTA_PRIMARY} w-full sm:w-auto`}>
              Réserver ma démo gratuite <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* ═══ PIED DE PAGE ═══ */}
      <footer className="border-t border-[#2A2A2B] py-8 text-center text-xs text-[#6B6A67]">
        <div className="mx-auto max-w-6xl px-5">
          © {new Date().getFullYear()} ScaleUp Elite Agency. Des systèmes sur mesure pour les agences de voyages.
        </div>
      </footer>

      {/* ═══ CTA MOBILE COLLANT ═══ */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#2A2A2B] bg-[#0E0E0F]/90 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl md:hidden">
        <a href="#demo-booking" className={`${CTA_PRIMARY} w-full`}>
          Réserver ma démo gratuite <ArrowRight className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
}