'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    question: "Nous utilisons déjà un logiciel médical standard. Pourquoi changer ?",
    answer:
      "Les outils standards sont génériques. Nous construisons des systèmes sur-mesure conçus spécifiquement pour le flux de travail de votre clinique. Cela signifie moins de clics, des intégrations parfaites et une expérience de marque unique.",
  },
  {
    question: "Combien de temps faut-il pour déployer notre système ?",
    answer:
      "Grâce à notre architecture puissante, nous pouvons généralement livrer votre système entièrement personnalisé en quelques semaines seulement, et non en plusieurs mois.",
  },
  {
    question: "Sera-t-il difficile pour mon secrétariat de s'y habituer ?",
    answer:
      "Pas du tout. Nous privilégions une interface claire et intuitive. Nous supprimons le superflu présent dans les logiciels traditionnels pour que votre équipe puisse le maîtriser dès le premier jour.",
  },
  {
    question: "Peut-on l'intégrer avec nos outils WhatsApp ou SMS actuels ?",
    answer:
      "Oui ! Notre plateforme inclut un constructeur de workflows qui peut déclencher automatiquement des messages WhatsApp, des e-mails et des SMS lors de la prise de rendez-vous.",
  },
  {
    question: "Et si nous avons besoin d'une nouvelle fonctionnalité plus tard ?",
    answer:
      "C'est l'avantage du sur-mesure. À mesure que votre clinique se développe, nous pouvons facilement ajouter de nouveaux modules ou des rapports personnalisés que les logiciels prêts à l'emploi ne permettraient jamais.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="py-20 sm:py-24 px-5 sm:px-8 bg-[#0E0E0F] border-b border-[#F7F5F0]/10">
      <div className="max-w-[820px] mx-auto">
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#C8A464]/10 border border-[#C8A464]/25 text-[10px] uppercase tracking-widest font-bold text-[#C8A464] mb-5">
            FAQ
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-medium text-[#F7F5F0] tracking-tighter mb-4">
            Questions Fréquentes
          </h2>
          <p className="text-[#F7F5F0]/60 text-base sm:text-lg font-light">
            Tout ce que vous devez savoir sur la mise à niveau de votre système.
          </p>
        </div>

        <div className="space-y-3 sm:space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className={`border rounded-2xl transition-all duration-200 overflow-hidden ${
                  isOpen
                    ? 'bg-[#1A1A1B]/80 border-[#C2496B]/40'
                    : 'bg-[#1A1A1B]/30 border-[#F7F5F0]/10 hover:border-[#F7F5F0]/20'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between text-left gap-4"
                >
                  <span className="text-[#F7F5F0] font-medium text-base sm:text-lg leading-snug">
                    {faq.question}
                  </span>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      isOpen ? 'bg-[#C2496B]/20 text-[#C2496B]' : 'bg-[#F7F5F0]/5 text-[#F7F5F0]/50'
                    }`}
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </div>
                </button>

                <div
                  className={`px-5 sm:px-6 overflow-hidden transition-all duration-300 ease-in-out ${
                    isOpen ? 'max-h-60 pb-5 sm:pb-6 opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <p className="text-[#F7F5F0]/65 text-sm sm:text-base font-light leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
