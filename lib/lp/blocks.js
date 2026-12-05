// Structured LP Blocks: Essential, Conversion-Boosting, and Optional

export const LP_BLOCKS = [
  // ── ESSENTIAL BLOCKS ────────────────────────────────────────────────────────
  {
    id: 'header-cta',
    number: 1,
    name: 'Header (Logo + CTA)',
    category: 'Essential',
    icon: 'PanelTop',
    description: 'Clean top navigation bar with your logo and one focused CTA button.',
    html: `
      <header class="lp-section lp-header" style="padding: 16px 24px; background: rgba(14,14,15,0.92); border-bottom: 1px solid #2A2A2B; color: #F7F5F0; font-family: Inter, system-ui, sans-serif; position: sticky; top: 0; z-index: 40; backdrop-filter: blur(12px);">
        <div style="max-width: 1040px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 16px;">
          <a href="#" style="display: flex; align-items: center; gap: 10px; text-decoration: none; color: #F7F5F0; font-weight: 800; font-size: 18px;">
            <img src="/assets/logo.png?v=2" alt="Logo" style="height: 32px; width: auto;" />
          </a>
          <a href="#booking-form" style="padding: 10px 20px; background: #C2496B; color: #FFFFFF; font-size: 13px; font-weight: 700; border-radius: 10px; text-decoration: none; white-space: nowrap;">
            Book Free Demo →
          </a>
        </div>
      </header>
    `,
  },
  {
    id: 'hero-headline',
    number: 2,
    name: 'Hero (Headline + Trust Chips + CTA)',
    category: 'Essential',
    icon: 'LayoutTemplate',
    description: 'Main promise headline, subheadline, primary CTA, and 3 trust chips (Free, 15 min, No commitment).',
    html: `
      <section class="lp-section lp-hero" style="padding: 72px 24px 48px; background: radial-gradient(circle at top center, rgba(194,73,107,0.16), #0E0E0F 65%); color: #F7F5F0; text-align: center; font-family: Inter, system-ui, sans-serif;">
        <div style="max-width: 780px; margin: 0 auto;">
          <h1 style="font-size: clamp(32px, 5vw, 54px); font-weight: 800; line-height: 1.1; margin: 0 0 18px; letter-spacing: -0.02em;">
            Stop Losing Clients in WhatsApp &amp; Excel. Automate Your Bookings in 7 Days.
          </h1>
          <p style="font-size: 18px; line-height: 1.6; color: #C9C7C2; max-width: 600px; margin: 0 auto 28px;">
            We build a turnkey booking &amp; CRM system tailored for your agency—so every inquiry is captured, followed up, and confirmed automatically.
          </p>
          <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-bottom: 30px;">
            <span style="padding: 6px 14px; border-radius: 999px; background: #1A1A1B; border: 1px solid #2A2A2B; font-size: 12px; font-weight: 600; color: #F7F5F0;">✓ 100% Free Demo</span>
            <span style="padding: 6px 14px; border-radius: 999px; background: #1A1A1B; border: 1px solid #2A2A2B; font-size: 12px; font-weight: 600; color: #F7F5F0;">⏱ 15 Minutes</span>
            <span style="padding: 6px 14px; border-radius: 999px; background: #1A1A1B; border: 1px solid #2A2A2B; font-size: 12px; font-weight: 600; color: #F7F5F0;">🛡 No Commitment</span>
          </div>
          <a href="#booking-form" style="display: inline-flex; align-items: center; justify-content: center; padding: 16px 34px; background: #C2496B; color: #FFFFFF; font-weight: 700; font-size: 16px; border-radius: 12px; text-decoration: none; box-shadow: 0 10px 30px rgba(194,73,107,0.35);">
            Book My Free 15-Min Demo →
          </a>
        </div>
      </section>
    `,
  },
  {
    id: 'hero-visual-mockup',
    number: 3,
    name: 'Hero Visual (Phone / System Mockup)',
    category: 'Essential',
    icon: 'Smartphone',
    description: 'Realistic phone & booking system mockup showing the live result instead of a generic stock photo.',
    html: `
      <section class="lp-section lp-hero-visual" style="padding: 20px 24px 64px; background: #0E0E0F; color: #F7F5F0; font-family: Inter, system-ui, sans-serif;">
        <div style="max-width: 360px; margin: 0 auto; background: #1A1A1B; border: 4px solid #2A2A2B; border-radius: 36px; padding: 20px 18px; box-shadow: 0 28px 70px rgba(0,0,0,0.6);">
          <div style="width: 64px; height: 5px; background: #2A2A2B; border-radius: 999px; margin: 0 auto 18px;"></div>
          <div style="background: #0E0E0F; border: 1px solid #2A2A2B; border-radius: 16px; padding: 14px; margin-bottom: 12px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
              <span style="font-size: 11px; font-weight: 700; color: #C2496B;">NEW BOOKING CONFIRMED</span>
              <span style="font-size: 11px; color: #6B6A67;">Just now</span>
            </div>
            <div style="font-size: 15px; font-weight: 700;">Youssef B. — 5 Days SUV</div>
            <div style="font-size: 12px; color: #C9C7C2; margin-top: 4px;">WhatsApp auto-confirmation sent ✓</div>
          </div>
          <div style="background: #0E0E0F; border: 1px solid #2A2A2B; border-radius: 16px; padding: 14px; margin-bottom: 12px;">
            <div style="font-size: 11px; font-weight: 700; color: #C8A464; margin-bottom: 6px;">TODAY'S PIPELINE</div>
            <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 4px;">
              <span style="color: #C9C7C2;">New Leads</span><span style="font-weight: 700;">14</span>
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 13px;">
              <span style="color: #C9C7C2;">Confirmed Demos</span><span style="font-weight: 700; color: #4ADE80;">6</span>
            </div>
          </div>
          <div style="text-align: center; font-size: 11px; color: #6B6A67; padding-top: 4px;">Live System Preview</div>
        </div>
      </section>
    `,
  },
  {
    id: 'problem-pains',
    number: 4,
    name: 'Problem (Daily Pains)',
    category: 'Essential',
    icon: 'Target',
    description: 'The daily frustrations your visitor recognizes immediately, written in their own words.',
    html: `
      <section class="lp-section lp-problem" style="padding: 72px 24px; background: #141415; color: #F7F5F0; font-family: Inter, system-ui, sans-serif;">
        <div style="max-width: 960px; margin: 0 auto;">
          <div style="text-align: center; margin-bottom: 40px;">
            <span style="color: #C2496B; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.14em;">Sound Familiar?</span>
            <h2 style="font-size: 32px; font-weight: 800; margin: 10px 0 0;">Why Most Agencies Lose Clients Every Single Day</h2>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 18px;">
            <div style="background: #1A1A1B; border: 1px solid #2A2A2B; border-radius: 14px; padding: 24px;">
              <div style="color: #C2496B; font-weight: 800; font-size: 18px; margin-bottom: 8px;">✕ Buried in WhatsApp</div>
              <p style="font-size: 14px; color: #C9C7C2; line-height: 1.6; margin: 0;">Clients message at night, get buried under 40 other chats, and book with your competitor by morning.</p>
            </div>
            <div style="background: #1A1A1B; border: 1px solid #2A2A2B; border-radius: 14px; padding: 24px;">
              <div style="color: #C2496B; font-weight: 800; font-size: 18px; margin-bottom: 8px;">✕ Excel &amp; Notebook Chaos</div>
              <p style="font-size: 14px; color: #C9C7C2; line-height: 1.6; margin: 0;">Double bookings, forgotten follow-ups, and zero visibility on which ads actually bring paying clients.</p>
            </div>
            <div style="background: #1A1A1B; border: 1px solid #2A2A2B; border-radius: 14px; padding: 24px;">
              <div style="color: #C2496B; font-weight: 800; font-size: 18px; margin-bottom: 8px;">✕ Tire-Kickers Wasting Time</div>
              <p style="font-size: 14px; color: #C9C7C2; line-height: 1.6; margin: 0;">Spending hours answering “price?” messages from people who never intended to book.</p>
            </div>
          </div>
        </div>
      </section>
    `,
  },
  {
    id: 'solution-system',
    number: 5,
    name: 'Solution (Custom System vs Generic)',
    category: 'Essential',
    icon: 'Sparkles',
    description: 'Explain what you build and how it is specifically different from bloated generic software.',
    html: `
      <section class="lp-section lp-solution" style="padding: 72px 24px; background: #0E0E0F; color: #F7F5F0; font-family: Inter, system-ui, sans-serif;">
        <div style="max-width: 920px; margin: 0 auto; background: #1A1A1B; border: 1px solid #2A2A2B; border-radius: 20px; padding: 40px 32px;">
          <span style="color: #C8A464; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.14em;">The Solution</span>
          <h2 style="font-size: 32px; font-weight: 800; margin: 10px 0 14px;">Built Around Your Workflow—Not Generic Software</h2>
          <p style="color: #C9C7C2; font-size: 15px; line-height: 1.7; margin-bottom: 24px;">
            Generic CRMs force you to change how you work and still leave you chasing leads manually. We install a ready-to-run system tailored to your exact business:
          </p>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px;">
            <div style="padding: 16px; background: #0E0E0F; border-radius: 12px; border: 1px solid #2A2A2B; font-size: 14px;"><strong style="color:#C2496B;">1.</strong> High-converting landing page</div>
            <div style="padding: 16px; background: #0E0E0F; border-radius: 12px; border: 1px solid #2A2A2B; font-size: 14px;"><strong style="color:#C2496B;">2.</strong> Live calendar &amp; WhatsApp alerts</div>
            <div style="padding: 16px; background: #0E0E0F; border-radius: 12px; border: 1px solid #2A2A2B; font-size: 14px;"><strong style="color:#C2496B;">3.</strong> Central CRM + abandoned lead recovery</div>
          </div>
        </div>
      </section>
    `,
  },
  {
    id: 'benefits-outcomes',
    number: 6,
    name: 'Benefits & Features (Outcomes)',
    category: 'Essential',
    icon: 'Columns',
    description: 'What they get, written as concrete outcomes (time saved, clients kept, faster replies).',
    html: `
      <section class="lp-section lp-benefits" style="padding: 72px 24px; background: #141415; color: #F7F5F0; font-family: Inter, system-ui, sans-serif;">
        <div style="max-width: 980px; margin: 0 auto;">
          <div style="text-align: center; margin-bottom: 40px;">
            <span style="color: #C2496B; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.14em;">Real Outcomes</span>
            <h2 style="font-size: 32px; font-weight: 800; margin: 10px 0 0;">What Changes From Day One</h2>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 18px;">
            <div style="background: #1A1A1B; border: 1px solid #2A2A2B; border-radius: 14px; padding: 24px;">
              <div style="font-size: 26px; margin-bottom: 10px;">⏱️</div>
              <h3 style="font-size: 17px; font-weight: 700; margin: 0 0 8px;">10+ Hours Saved Weekly</h3>
              <p style="font-size: 14px; color: #C9C7C2; line-height: 1.6; margin: 0;">Clients pick their own time slot and receive instant confirmation without manual back-and-forth.</p>
            </div>
            <div style="background: #1A1A1B; border: 1px solid #2A2A2B; border-radius: 14px; padding: 24px;">
              <div style="font-size: 26px; margin-bottom: 10px;">🤝</div>
              <h3 style="font-size: 17px; font-weight: 700; margin: 0 0 8px;">Keep Every Client</h3>
              <p style="font-size: 14px; color: #C9C7C2; line-height: 1.6; margin: 0;">Even visitors who start filling the form and leave are captured so you can follow up.</p>
            </div>
            <div style="background: #1A1A1B; border: 1px solid #2A2A2B; border-radius: 14px; padding: 24px;">
              <div style="font-size: 26px; margin-bottom: 10px;">📊</div>
              <h3 style="font-size: 17px; font-weight: 700; margin: 0 0 8px;">Clear ROI Tracking</h3>
              <p style="font-size: 14px; color: #C9C7C2; line-height: 1.6; margin: 0;">See exact views, conversion rate (CVR), and booked demos per campaign in one dashboard.</p>
            </div>
          </div>
        </div>
      </section>
    `,
  },
  {
    id: 'how-it-works',
    number: 7,
    name: 'How It Works (3 Simple Steps)',
    category: 'Essential',
    icon: 'Ruler',
    description: '3 simple steps from booking the demo to seeing the live system running.',
    html: `
      <section class="lp-section lp-how-it-works" style="padding: 72px 24px; background: #0E0E0F; color: #F7F5F0; font-family: Inter, system-ui, sans-serif;">
        <div style="max-width: 920px; margin: 0 auto;">
          <div style="text-align: center; margin-bottom: 40px;">
            <span style="color: #C8A464; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.14em;">Simple Process</span>
            <h2 style="font-size: 32px; font-weight: 800; margin: 10px 0 0;">From Demo to Live System in 3 Steps</h2>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px;">
            <div style="background: #1A1A1B; border: 1px solid #2A2A2B; border-radius: 14px; padding: 26px;">
              <div style="font-size: 12px; font-weight: 800; color: #C2496B; margin-bottom: 8px;">STEP 01</div>
              <h3 style="font-size: 18px; font-weight: 700; margin: 0 0 8px;">Book Your 15-Min Demo</h3>
              <p style="font-size: 14px; color: #C9C7C2; line-height: 1.6; margin: 0;">Pick a time slot below and see the live system tailored to your business.</p>
            </div>
            <div style="background: #1A1A1B; border: 1px solid #2A2A2B; border-radius: 14px; padding: 26px;">
              <div style="font-size: 12px; font-weight: 800; color: #C2496B; margin-bottom: 8px;">STEP 02</div>
              <h3 style="font-size: 18px; font-weight: 700; margin: 0 0 8px;">We Build &amp; Connect Everything</h3>
              <p style="font-size: 14px; color: #C9C7C2; line-height: 1.6; margin: 0;">We set up your landing page, booking calendar, WhatsApp alerts, and Meta Pixel.</p>
            </div>
            <div style="background: #1A1A1B; border: 1px solid #2A2A2B; border-radius: 14px; padding: 26px;">
              <div style="font-size: 12px; font-weight: 800; color: #C2496B; margin-bottom: 8px;">STEP 03</div>
              <h3 style="font-size: 18px; font-weight: 700; margin: 0 0 8px;">Launch &amp; Track Results</h3>
              <p style="font-size: 14px; color: #C9C7C2; line-height: 1.6; margin: 0;">Start receiving qualified bookings while tracking every visitor and lead automatically.</p>
            </div>
          </div>
        </div>
      </section>
    `,
  },
  {
    id: 'faq-objections',
    number: 8,
    name: 'Objection Handling & FAQ',
    category: 'Essential',
    icon: 'HelpCircle',
    description: 'Handles "no time", "too complicated", "too small", and "what if I don\'t like it".',
    html: `
      <section class="lp-section lp-faq" style="padding: 72px 24px; background: #141415; color: #F7F5F0; font-family: Inter, system-ui, sans-serif;">
        <div style="max-width: 780px; margin: 0 auto;">
          <div style="text-align: center; margin-bottom: 36px;">
            <span style="color: #C2496B; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.14em;">Questions Answered</span>
            <h2 style="font-size: 32px; font-weight: 800; margin: 10px 0 0;">Frequently Asked Questions</h2>
          </div>
          <div style="display: grid; gap: 14px;">
            <div style="background: #1A1A1B; border: 1px solid #2A2A2B; border-radius: 14px; padding: 20px 24px;">
              <h3 style="font-size: 16px; font-weight: 700; margin: 0 0 6px;">“I don’t have time to set up new software.”</h3>
              <p style="font-size: 14px; color: #C9C7C2; margin: 0; line-height: 1.6;">We do 100% of the setup for you. All we need is a 15-minute call to understand your offer and calendar.</p>
            </div>
            <div style="background: #1A1A1B; border: 1px solid #2A2A2B; border-radius: 14px; padding: 20px 24px;">
              <h3 style="font-size: 16px; font-weight: 700; margin: 0 0 6px;">“Is it too complicated for my team?”</h3>
              <p style="font-size: 14px; color: #C9C7C2; margin: 0; line-height: 1.6;">If you can use WhatsApp, you can use this. Everything is clean, mobile-friendly, and in plain language.</p>
            </div>
            <div style="background: #1A1A1B; border: 1px solid #2A2A2B; border-radius: 14px; padding: 20px 24px;">
              <h3 style="font-size: 16px; font-weight: 700; margin: 0 0 6px;">“My agency is still small—is this for me?”</h3>
              <p style="font-size: 14px; color: #C9C7C2; margin: 0; line-height: 1.6;">Small teams benefit the most because you can’t afford to miss leads while serving existing clients.</p>
            </div>
            <div style="background: #1A1A1B; border: 1px solid #2A2A2B; border-radius: 14px; padding: 20px 24px;">
              <h3 style="font-size: 16px; font-weight: 700; margin: 0 0 6px;">“What if I don’t like it after the demo?”</h3>
              <p style="font-size: 14px; color: #C9C7C2; margin: 0; line-height: 1.6;">Zero commitment. If the demo doesn’t convince you, you pay nothing and owe nothing.</p>
            </div>
          </div>
        </div>
      </section>
    `,
  },
  // #9 is Booking Form (handled dynamically via DEFAULT_BOOKING_CONFIG / BookingFormConfigModal)
  {
    id: 'final-cta',
    number: 10,
    name: 'Final CTA',
    category: 'Essential',
    icon: 'PhoneCall',
    description: 'One last push after the FAQ to book the demo.',
    html: `
      <section class="lp-section lp-final-cta" style="padding: 72px 24px; background: radial-gradient(circle at bottom center, rgba(194,73,107,0.2), #0E0E0F 70%); color: #F7F5F0; text-align: center; font-family: Inter, system-ui, sans-serif;">
        <div style="max-width: 660px; margin: 0 auto;">
          <h2 style="font-size: 34px; font-weight: 800; margin: 0 0 12px;">Ready to Stop Losing Leads?</h2>
          <p style="font-size: 16px; color: #C9C7C2; margin: 0 0 28px; line-height: 1.6;">
            Book your free 15-minute demo now and see how your agency can run on autopilot.
          </p>
          <a href="#booking-form" style="display: inline-flex; align-items: center; justify-content: center; padding: 16px 36px; background: #C2496B; color: #FFFFFF; font-weight: 700; font-size: 16px; border-radius: 12px; text-decoration: none; box-shadow: 0 12px 32px rgba(194,73,107,0.4);">
            Book My Free Demo →
          </a>
        </div>
      </section>
    `,
  },
  {
    id: 'footer-legal',
    number: 11,
    name: 'Footer (Brand, Contact & Legal Links)',
    category: 'Essential',
    icon: 'FileText',
    description: 'Brand name, contact info, and Privacy Policy / Terms legal links.',
    html: `
      <footer class="lp-section lp-footer" style="padding: 40px 24px 88px; background: #0A0A0B; border-top: 1px solid #2A2A2B; color: #C9C7C2; font-family: Inter, system-ui, sans-serif;">
        <div style="max-width: 980px; margin: 0 auto; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 20px; font-size: 13px;">
          <div>
            <div style="font-weight: 800; color: #F7F5F0; font-size: 15px; margin-bottom: 4px;">Wellmade Digital</div>
            <div>Contact: contact@wellmadedigital.com • +212 600 000 000</div>
          </div>
          <div style="display: flex; gap: 20px;">
            <a href="/privacy-policy" style="color: #C9C7C2; text-decoration: none;">Privacy Policy</a>
            <a href="/privacy-policy#terms" style="color: #C9C7C2; text-decoration: none;">Terms of Service</a>
          </div>
        </div>
      </footer>
    `,
  },
  {
    id: 'sticky-mobile-cta',
    number: 12,
    name: 'Sticky Mobile CTA',
    category: 'Essential',
    icon: 'MousePointerClick',
    description: 'Fixed bottom CTA bar that stays visible on mobile phones while scrolling.',
    html: `
      <div class="lp-section lp-sticky-cta" style="position: fixed; bottom: 0; left: 0; right: 0; z-index: 45; padding: 12px 16px; background: rgba(14,14,15,0.94); border-top: 1px solid #2A2A2B; backdrop-filter: blur(10px); text-align: center; font-family: Inter, system-ui, sans-serif;">
        <a href="#booking-form" style="display: block; max-width: 440px; margin: 0 auto; padding: 14px 20px; background: #C2496B; color: #FFFFFF; font-weight: 700; font-size: 15px; border-radius: 12px; text-decoration: none; box-shadow: 0 6px 24px rgba(194,73,107,0.4);">
          Book Free 15-Min Demo →
        </a>
      </div>
    `,
  },

  // ── CONVERSION-BOOSTING BLOCKS ──────────────────────────────────────────────
  {
    id: 'social-proof',
    number: 13,
    name: 'Social Proof (Testimonials & Pilot Case)',
    category: 'Conversion',
    icon: 'MessageSquareQuote',
    description: 'Testimonials, agencies helped counter, and a mini case study from a pilot agency.',
    html: `
      <section class="lp-section lp-social-proof" style="padding: 72px 24px; background: #141415; color: #F7F5F0; font-family: Inter, system-ui, sans-serif;">
        <div style="max-width: 960px; margin: 0 auto;">
          <div style="text-align: center; margin-bottom: 40px;">
            <span style="color: #C8A464; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.14em;">Trusted By Local Agencies</span>
            <h2 style="font-size: 32px; font-weight: 800; margin: 10px 0 0;">Real Pilot Results &amp; Client Feedback</h2>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px;">
            <div style="background: #1A1A1B; border: 1px solid #C8A464; border-radius: 16px; padding: 26px;">
              <span style="font-size: 11px; font-weight: 800; color: #C8A464; text-transform: uppercase;">Pilot Case Study</span>
              <h3 style="font-size: 18px; font-weight: 700; margin: 8px 0 10px;">Marrakech Agency: +38% Booked Calls in 14 Days</h3>
              <p style="font-size: 14px; color: #C9C7C2; line-height: 1.6; margin: 0;">Replaced manual WhatsApp back-and-forth with an automated booking flow and recovered 9 abandoned leads in week one.</p>
            </div>
            <div style="background: #1A1A1B; border: 1px solid #2A2A2B; border-radius: 16px; padding: 26px;">
              <div style="color: #C8A464; margin-bottom: 10px;">★★★★★</div>
              <p style="font-size: 14px; color: #C9C7C2; line-height: 1.6; margin: 0 0 16px;">“We finally stopped losing leads at night. Clients book their slot directly and show up ready.”</p>
              <div style="font-weight: 700; font-size: 14px;">Karim B.</div>
              <div style="font-size: 12px; color: #6B6A67;">Agency Owner • Casablanca</div>
            </div>
          </div>
        </div>
      </section>
    `,
  },
  {
    id: 'before-after',
    number: 14,
    name: 'Before / After Comparison',
    category: 'Conversion',
    icon: 'Contrast',
    description: 'Paper, WhatsApp & Excel on one side vs. One unified automated system on the other.',
    html: `
      <section class="lp-section lp-before-after" style="padding: 72px 24px; background: #0E0E0F; color: #F7F5F0; font-family: Inter, system-ui, sans-serif;">
        <div style="max-width: 920px; margin: 0 auto;">
          <div style="text-align: center; margin-bottom: 36px;">
            <span style="color: #C2496B; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.14em;">Before vs. After</span>
            <h2 style="font-size: 32px; font-weight: 800; margin: 10px 0 0;">WhatsApp &amp; Excel vs. One System</h2>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px;">
            <div style="background: #1A1A1B; border: 1px solid #2A2A2B; border-radius: 16px; padding: 28px;">
              <div style="font-size: 12px; font-weight: 800; color: #6B6A67; text-transform: uppercase; margin-bottom: 14px;">BEFORE (Paper / WhatsApp / Excel)</div>
              <ul style="list-style: none; padding: 0; margin: 0; display: grid; gap: 12px; color: #C9C7C2; font-size: 14px;">
                <li>✕ Messages buried in 50+ WhatsApp chats</li>
                <li>✕ Manual Excel updates &amp; double bookings</li>
                <li>✕ Zero visibility on people who didn’t submit</li>
              </ul>
            </div>
            <div style="background: #1A1A1B; border: 1px solid #C2496B; border-radius: 16px; padding: 28px;">
              <div style="font-size: 12px; font-weight: 800; color: #C2496B; text-transform: uppercase; margin-bottom: 14px;">AFTER (One Unified System)</div>
              <ul style="list-style: none; padding: 0; margin: 0; display: grid; gap: 12px; color: #F7F5F0; font-size: 14px;">
                <li>✓ Automated booking calendar &amp; instant alerts</li>
                <li>✓ Every lead &amp; partial form saved in CRM</li>
                <li>✓ Clear CVR &amp; ROI dashboard per campaign</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    `,
  },
  {
    id: 'demo-preview',
    number: 15,
    name: 'Demo Preview (Real CRM Screenshots)',
    category: 'Conversion',
    icon: 'MonitorPlay',
    description: 'Showcase screenshots or a short walkthrough preview of the real CRM.',
    html: `
      <section class="lp-section lp-demo-preview" style="padding: 72px 24px; background: #141415; color: #F7F5F0; font-family: Inter, system-ui, sans-serif;">
        <div style="max-width: 920px; margin: 0 auto; text-align: center;">
          <span style="color: #C8A464; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.14em;">Inside The System</span>
          <h2 style="font-size: 32px; font-weight: 800; margin: 10px 0 14px;">See What You Get Inside Your Dashboard</h2>
          <p style="color: #C9C7C2; font-size: 15px; max-width: 580px; margin: 0 auto 32px;">Manage leads, booked demos, unsubmitted forms, and team follow-ups from one clean screen.</p>
          <div style="background: #1A1A1B; border: 1px solid #2A2A2B; border-radius: 18px; overflow: hidden;">
            <img src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1200&auto=format&fit=crop" alt="Real CRM Dashboard Preview" style="width: 100%; height: 360px; object-fit: cover; display: block;" />
          </div>
        </div>
      </section>
    `,
  },
  {
    id: 'offer-details',
    number: 16,
    name: 'Offer Details (Included + Starting Price)',
    category: 'Conversion',
    icon: 'PackagePlus',
    description: 'What is included (CRM, website, setup, support) plus transparent "Starting from" pricing.',
    html: `
      <section class="lp-section lp-offer" style="padding: 72px 24px; background: #0E0E0F; color: #F7F5F0; font-family: Inter, system-ui, sans-serif;">
        <div style="max-width: 760px; margin: 0 auto; background: #1A1A1B; border: 1px solid #C2496B; border-radius: 20px; padding: 36px 30px;">
          <div style="text-align: center; margin-bottom: 24px;">
            <span style="color: #C8A464; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.14em;">Turnkey Package</span>
            <h2 style="font-size: 30px; font-weight: 800; margin: 8px 0;">Everything Included — Ready in 7 Days</h2>
            <div style="font-size: 20px; font-weight: 800; color: #C2496B; margin-top: 6px;">Starting from 2,500 MAD</div>
          </div>
          <div style="display: grid; gap: 12px; margin-bottom: 28px; font-size: 14px;">
            <div style="padding: 14px 16px; background: #0E0E0F; border: 1px solid #2A2A2B; border-radius: 10px;">✓ Custom High-Converting Landing Page &amp; Website</div>
            <div style="padding: 14px 16px; background: #0E0E0F; border: 1px solid #2A2A2B; border-radius: 10px;">✓ Private CRM + Unsubmitted Form Recovery</div>
            <div style="padding: 14px 16px; background: #0E0E0F; border: 1px solid #2A2A2B; border-radius: 10px;">✓ Done-For-You Setup, Meta Pixel &amp; WhatsApp Alerts</div>
            <div style="padding: 14px 16px; background: #0E0E0F; border: 1px solid #2A2A2B; border-radius: 10px;">✓ Ongoing Technical Support &amp; Team Training</div>
          </div>
          <a href="#booking-form" style="display: block; text-align: center; padding: 15px; background: #C2496B; color: #FFFFFF; font-weight: 700; border-radius: 12px; text-decoration: none;">
            Book Demo to Get Exact Quote →
          </a>
        </div>
      </section>
    `,
  },
  {
    id: 'risk-reversal',
    number: 17,
    name: 'Risk Reversal & Guarantee',
    category: 'Conversion',
    icon: 'Shield',
    description: 'Reassuring guarantee: "If the demo doesn\'t convince you, you lose nothing."',
    html: `
      <section class="lp-section lp-risk-reversal" style="padding: 52px 24px; background: #141415; color: #F7F5F0; font-family: Inter, system-ui, sans-serif;">
        <div style="max-width: 780px; margin: 0 auto; background: linear-gradient(135deg, rgba(200,164,100,0.12), #1A1A1B); border: 1px solid rgba(200,164,100,0.4); border-radius: 18px; padding: 34px; text-align: center;">
          <div style="font-size: 28px; margin-bottom: 10px;">🛡️</div>
          <h2 style="font-size: 24px; font-weight: 800; margin: 0 0 10px;">Zero-Risk Promise</h2>
          <p style="color: #C9C7C2; font-size: 15px; line-height: 1.65; max-width: 560px; margin: 0 auto;">
            If the 15-minute demo doesn’t convince you that this will save you hours and bring more bookings, you lose nothing—no pressure, no commitment.
          </p>
        </div>
      </section>
    `,
  },
  {
    id: 'about-founder',
    number: 18,
    name: 'About You / Founder Story',
    category: 'Conversion',
    icon: 'UserCheck',
    description: 'A real face, short story, and why you specialize in this niche (builds trust fast in Morocco).',
    html: `
      <section class="lp-section lp-founder" style="padding: 72px 24px; background: #0E0E0F; color: #F7F5F0; font-family: Inter, system-ui, sans-serif;">
        <div style="max-width: 820px; margin: 0 auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 32px; align-items: center; background: #1A1A1B; border: 1px solid #2A2A2B; border-radius: 20px; padding: 32px;">
          <div style="text-align: center;">
            <img src="https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=600&auto=format&fit=crop" alt="Founder" style="width: 180px; height: 180px; object-fit: cover; border-radius: 50%; border: 3px solid #C2496B; margin: 0 auto; display: block;" />
          </div>
          <div>
            <span style="color: #C8A464; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.14em;">Who Built This</span>
            <h2 style="font-size: 26px; font-weight: 800; margin: 8px 0 12px;">Built Locally for Moroccan Agencies</h2>
            <p style="font-size: 14px; color: #C9C7C2; line-height: 1.7; margin: 0;">
              After seeing dozens of great agencies lose bookings simply because inquiries got buried in WhatsApp, we built a dedicated system designed around how clients in Morocco actually book and communicate.
            </p>
          </div>
        </div>
      </section>
    `,
  },
  {
    id: 'whatsapp-button',
    number: 19,
    name: 'WhatsApp Direct Button',
    category: 'Conversion',
    icon: 'MessageCircle',
    description: 'Direct WhatsApp CTA block for owners who prefer to message first.',
    html: `
      <section class="lp-section lp-whatsapp-cta" style="padding: 36px 24px; background: #141415; color: #F7F5F0; text-align: center; font-family: Inter, system-ui, sans-serif;">
        <div style="max-width: 560px; margin: 0 auto; background: #1A1A1B; border: 1px solid #25D366; border-radius: 16px; padding: 24px;">
          <h3 style="font-size: 18px; font-weight: 700; margin: 0 0 8px;">Prefer to Chat on WhatsApp First?</h3>
          <p style="font-size: 13px; color: #C9C7C2; margin: 0 0 16px;">Send us a quick message and we’ll answer your questions directly.</p>
          <a href="https://wa.me/212600000000" target="_blank" rel="noopener noreferrer" style="display: inline-flex; align-items: center; gap: 8px; padding: 12px 24px; background: #25D366; color: #0E0E0F; font-weight: 800; font-size: 14px; border-radius: 10px; text-decoration: none;">
            Message Us on WhatsApp →
          </a>
        </div>
      </section>
    `,
  },

  // ── OPTIONAL BLOCKS ─────────────────────────────────────────────────────────
  {
    id: 'urgency-scarcity',
    number: 20,
    name: 'Urgency / Scarcity Banner',
    category: 'Optional',
    icon: 'Flame',
    description: '"Limited demos per week" callout (use only when true).',
    html: `
      <section class="lp-section lp-urgency" style="padding: 18px 24px; background: rgba(194,73,107,0.14); border-top: 1px solid rgba(194,73,107,0.3); border-bottom: 1px solid rgba(194,73,107,0.3); color: #F7F5F0; text-align: center; font-family: Inter, system-ui, sans-serif;">
        <div style="font-size: 13px; font-weight: 700; color: #F7F5F0;">
          ⚡ Limited Onboarding Capacity: Only <span style="color: #C2496B;">5 demo &amp; setup spots</span> open this week.
        </div>
      </section>
    `,
  },
  {
    id: 'results-numbers',
    number: 21,
    name: 'Results & Numbers',
    category: 'Optional',
    icon: 'BarChart3',
    description: 'Key performance numbers: hours saved, requests handled, response speed.',
    html: `
      <section class="lp-section lp-numbers" style="padding: 56px 24px; background: #0E0E0F; color: #F7F5F0; font-family: Inter, system-ui, sans-serif;">
        <div style="max-width: 900px; margin: 0 auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; text-align: center;">
          <div style="background: #1A1A1B; border: 1px solid #2A2A2B; border-radius: 14px; padding: 24px;">
            <div style="font-size: 32px; font-weight: 800; color: #C2496B;">12h+</div>
            <div style="font-size: 13px; color: #C9C7C2; margin-top: 4px;">Saved Per Week</div>
          </div>
          <div style="background: #1A1A1B; border: 1px solid #2A2A2B; border-radius: 14px; padding: 24px;">
            <div style="font-size: 32px; font-weight: 800; color: #C8A464;">&lt; 30s</div>
            <div style="font-size: 13px; color: #C9C7C2; margin-top: 4px;">Automated Lead Reply</div>
          </div>
          <div style="background: #1A1A1B; border: 1px solid #2A2A2B; border-radius: 14px; padding: 24px;">
            <div style="font-size: 32px; font-weight: 800; color: #4ADE80;">100%</div>
            <div style="font-size: 13px; color: #C9C7C2; margin-top: 4px;">Inquiries Tracked</div>
          </div>
        </div>
      </section>
    `,
  },
  {
    id: 'comparison-table',
    number: 22,
    name: 'Comparison Table (You vs Excel vs Generic CRM)',
    category: 'Optional',
    icon: 'Table',
    description: 'Clear 3-way comparison showing why your custom system beats Excel and generic CRMs.',
    html: `
      <section class="lp-section lp-comparison" style="padding: 72px 24px; background: #141415; color: #F7F5F0; font-family: Inter, system-ui, sans-serif;">
        <div style="max-width: 900px; margin: 0 auto; overflow-x: auto;">
          <h2 style="text-align: center; font-size: 30px; font-weight: 800; margin: 0 0 28px;">How We Compare</h2>
          <table style="width: 100%; border-collapse: collapse; background: #1A1A1B; border: 1px solid #2A2A2B; border-radius: 14px; overflow: hidden; font-size: 14px;">
            <thead>
              <tr style="background: #0E0E0F; text-align: left;">
                <th style="padding: 14px 18px;">Feature</th>
                <th style="padding: 14px 18px; color: #C2496B;">Our System</th>
                <th style="padding: 14px 18px; color: #6B6A67;">Excel / WhatsApp</th>
                <th style="padding: 14px 18px; color: #6B6A67;">Generic CRM</th>
              </tr>
            </thead>
            <tbody>
              <tr style="border-top: 1px solid #2A2A2B;">
                <td style="padding: 14px 18px;">Done-For-You Setup</td>
                <td style="padding: 14px 18px; color: #4ADE80; font-weight: 700;">✓ Yes</td>
                <td style="padding: 14px 18px; color: #6B6A67;">✕ Manual</td>
                <td style="padding: 14px 18px; color: #6B6A67;">✕ DIY</td>
              </tr>
              <tr style="border-top: 1px solid #2A2A2B;">
                <td style="padding: 14px 18px;">Live Booking + Slots</td>
                <td style="padding: 14px 18px; color: #4ADE80; font-weight: 700;">✓ Built-in</td>
                <td style="padding: 14px 18px; color: #6B6A67;">✕ No</td>
                <td style="padding: 14px 18px; color: #C9C7C2;">Extra Cost</td>
              </tr>
              <tr style="border-top: 1px solid #2A2A2B;">
                <td style="padding: 14px 18px;">Unsubmitted Form Recovery</td>
                <td style="padding: 14px 18px; color: #4ADE80; font-weight: 700;">✓ Included</td>
                <td style="padding: 14px 18px; color: #6B6A67;">✕ No</td>
                <td style="padding: 14px 18px; color: #6B6A67;">✕ No</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    `,
  },
  {
    id: 'secondary-lead-magnet',
    number: 23,
    name: 'Secondary Lead Magnet (Free Checklist)',
    category: 'Optional',
    icon: 'FileDown',
    description: 'Capture owners who aren’t ready to book yet with a free checklist.',
    html: `
      <section class="lp-section lp-lead-magnet" style="padding: 56px 24px; background: #0E0E0F; color: #F7F5F0; font-family: Inter, system-ui, sans-serif;">
        <div style="max-width: 640px; margin: 0 auto; background: #1A1A1B; border: 1px solid #2A2A2B; border-radius: 18px; padding: 30px; text-align: center;">
          <span style="color: #C8A464; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.14em;">Not Ready to Book Yet?</span>
          <h3 style="font-size: 22px; font-weight: 800; margin: 8px 0 10px;">Get Our Free Agency Conversion Checklist</h3>
          <p style="font-size: 14px; color: #C9C7C2; margin: 0 0 20px;">Enter your WhatsApp or email and we’ll send the checklist right away.</p>
          <form class="lp-booking-form" data-lp-booking-form="true" data-redirect-url="/thank-you" action="/api/lp-booking" method="POST" style="display: flex; flex-wrap: wrap; gap: 10px; justify-content: center;">
            <input type="text" name="phone" required placeholder="WhatsApp or Email..." style="flex: 1; min-width: 220px; padding: 12px 14px; background: #0E0E0F; border: 1px solid #2A2A2B; border-radius: 10px; color: #F7F5F0; font-size: 14px;" />
            <button type="submit" style="padding: 12px 22px; background: #C2496B; color: #FFFFFF; font-weight: 700; font-size: 14px; border: none; border-radius: 10px; cursor: pointer;">Send Checklist →</button>
          </form>
        </div>
      </section>
    `,
  },
  {
    id: 'video-attach',
    number: 24,
    name: 'Video Showcase (Attach / Embed Video)',
    category: 'Conversion',
    icon: 'Video',
    description: 'Attach an MP4 video or embed a YouTube / Vimeo / Loom walkthrough video.',
    html: `
      <section class="lp-section lp-video-section" style="padding: 72px 24px; background: #0E0E0F; color: #F7F5F0; font-family: Inter, system-ui, sans-serif;">
        <div style="max-width: 860px; margin: 0 auto; text-align: center;">
          <span style="display:inline-block; padding:5px 14px; border-radius:999px; background:rgba(194,73,107,0.14); color:#C2496B; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.12em; margin-bottom:12px;">
            2-Minute Walkthrough
          </span>
          <h2 style="font-size: 32px; font-weight: 800; margin: 0 0 12px;">Watch How It Works in Action</h2>
          <p style="font-size: 15px; color: #C9C7C2; max-width: 560px; margin: 0 auto 28px;">
            Click the video player below to paste a YouTube/Vimeo/Loom link or upload your own MP4 video.
          </p>
          <div class="lp-video-wrapper" style="position: relative; width: 100%; padding-bottom: 56.25%; height: 0; border-radius: 20px; overflow: hidden; border: 1px solid #2A2A2B; background: #000; box-shadow: 0 24px 60px rgba(0,0,0,0.5);">
            <video controls playsinline preload="metadata" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: block; background: #000; object-fit: cover;" src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4">
              Your browser does not support the video tag.
            </video>
          </div>
        </div>
      </section>
    `,
  },
];

export const DEFAULT_BOOKING_CONFIG = {
  badge: 'Free 15-Min Demo',
  title: 'Book Your Free Demo',
  subtitle: 'Just 4 quick details—pick a date & time that works for you.',
  buttonText: 'Confirm My Free Demo →',
  redirectUrl: '/thank-you',
  showCalendar: true,
  assignedTo: '',
  fields: [
    { name: 'full_name', label: 'Your Name', type: 'text', placeholder: 'e.g. Karim Benali', required: true, enabled: true },
    { name: 'business_name', label: 'Agency Name', type: 'text', placeholder: 'Your Agency', required: true, enabled: true },
    { name: 'phone', label: 'WhatsApp Number', type: 'tel', placeholder: '+212 6XX XXX XXX', required: true, enabled: true },
    { name: 'email', label: 'Email (Optional)', type: 'email', placeholder: 'you@agency.com', required: false, enabled: false },
    { name: 'city', label: 'City', type: 'text', placeholder: 'Casablanca, Marrakech...', required: false, enabled: false },
    { name: 'notes', label: 'Notes', type: 'textarea', placeholder: 'Anything you want us to prepare?', required: false, enabled: false },
  ],
};

export function generateBookingFormHtml(config = DEFAULT_BOOKING_CONFIG) {
  const fieldsHtml = (config.fields || DEFAULT_BOOKING_CONFIG.fields)
    .filter((f) => f.enabled)
    .map((f) => {
      const reqAttr = f.required ? 'required' : '';
      const reqStar = f.required ? '<span style="color:#C2496B;"> *</span>' : '';
      if (f.type === 'textarea') {
        return `
          <div style="margin-bottom: 16px;">
            <label style="display:block; font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; color:#C9C7C2; margin-bottom:7px;">${f.label}${reqStar}</label>
            <textarea name="${f.name}" placeholder="${f.placeholder || ''}" ${reqAttr} rows="3" style="width:100%; padding:13px 15px; background:#0E0E0F; border:1px solid #2A2A2B; border-radius:12px; color:#F7F5F0; font-size:14px; outline:none; box-sizing:border-box; transition:border-color 0.2s;"></textarea>
          </div>
        `;
      }
      return `
        <div style="margin-bottom: 16px;">
          <label style="display:block; font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; color:#C9C7C2; margin-bottom:7px;">${f.label}${reqStar}</label>
          <input type="${f.type}" name="${f.name}" placeholder="${f.placeholder || ''}" ${reqAttr} style="width:100%; padding:13px 15px; background:#0E0E0F; border:1px solid #2A2A2B; border-radius:12px; color:#F7F5F0; font-size:14px; outline:none; box-sizing:border-box; transition:border-color 0.2s;" />
        </div>
      `;
    })
    .join('\n');

  const sampleDays = [
    { wd: 'SAT', num: '5', mo: 'Dec', active: false },
    { wd: 'SUN', num: '6', mo: 'Dec', active: false },
    { wd: 'MON', num: '7', mo: 'Dec', selected: true, active: true },
    { wd: 'TUE', num: '8', mo: 'Dec', active: true },
    { wd: 'WED', num: '9', mo: 'Dec', active: false },
    { wd: 'THU', num: '10', mo: 'Dec', active: false },
    { wd: 'FRI', num: '11', mo: 'Dec', active: false },
    { wd: 'SAT', num: '12', mo: 'Dec', active: false },
  ];
  const sampleDaysHtml = sampleDays
    .map(
      (d) => `
        <button type="button" class="lp-day-btn" ${d.active ? '' : 'disabled'} style="display:flex; flex-direction:column; align-items:center; justify-content:center; padding:10px 6px; border-radius:12px; border:1px solid ${d.selected ? '#C2496B' : d.active ? '#2A2A2B' : 'rgba(42,42,43,0.5)'}; background:${d.selected ? 'rgba(194,73,107,0.15)' : d.active ? '#1A1A1B' : 'rgba(14,14,15,0.4)'}; color:${d.selected ? '#C2496B' : d.active ? '#F7F5F0' : 'rgba(107,106,103,0.45)'}; opacity:${d.active ? '1' : '0.45'}; cursor:${d.active ? 'pointer' : 'not-allowed'};">
          <span style="font-size:10px; font-weight:700; letter-spacing:0.06em;">${d.wd}</span>
          <span style="font-size:16px; font-weight:800; line-height:1.2; margin:2px 0;">${d.num}</span>
          <span style="font-size:11px; opacity:0.8;">${d.mo}</span>
        </button>
      `
    )
    .join('');

  const sampleSlots = ['09:00', '10:00', '11:30', '14:00', '15:30', '17:00'];
  const sampleSlotButtonsHtml = sampleSlots
    .map(
      (slot) =>
        `<button type="button" class="lp-slot-btn" data-slot="${slot}" style="padding:10px 8px; border-radius:10px; border:1px solid #2A2A2B; background:#1A1A1B; color:#C9C7C2; font-size:13px; font-weight:700; cursor:pointer; text-align:center; transition:all 0.15s;">${slot}</button>`
    )
    .join('');

  const calendarHtml = config.showCalendar
    ? `
      <div class="lp-booking-calendar" style="margin-bottom: 20px; padding: 18px; background: #0E0E0F; border: 1px solid #2A2A2B; border-radius: 16px;">
        <div style="margin-bottom: 16px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <label style="display:block; font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; color:#C9C7C2;">1. Choose a Day <span style="color:#C2496B;">*</span></label>
            <span style="font-size:11px; color:#6B6A67;">Next 2 available days only</span>
          </div>
          <input type="hidden" name="meeting_date" class="lp-date-input" required />
          <div class="lp-days-grid" style="display:grid; grid-template-columns:repeat(4, 1fr); gap:8px;">
            ${sampleDaysHtml}
          </div>
        </div>
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <label style="display:block; font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; color:#C9C7C2;">2. Pick a Time Slot <span style="color:#C2496B;">*</span></label>
            <span class="lp-slot-status" style="font-size:11px; color:#6B6A67;">Loading available days...</span>
          </div>
          <input type="hidden" name="meeting_time" class="lp-time-input" required />
          <div class="lp-time-slots-grid" style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px;">
            ${sampleSlotButtonsHtml}
          </div>
        </div>
      </div>
    `
    : '';

  return `
    <section id="booking-form" class="lp-section lp-booking-section" style="padding: 80px 24px; background: radial-gradient(circle at top center, rgba(194,73,107,0.12), #0E0E0F 70%); color: #F7F5F0; font-family: Inter, system-ui, sans-serif;">
      <div style="max-width: 560px; margin: 0 auto; background: linear-gradient(180deg, #1D1D20 0%, #151517 100%); border: 1px solid rgba(194,73,107,0.35); border-radius: 24px; padding: 38px 30px; box-shadow: 0 28px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.03) inset;">
        <div style="text-align: center; margin-bottom: 28px;">
          <span style="display:inline-block; padding:6px 14px; border-radius:999px; background:rgba(194,73,107,0.15); border:1px solid rgba(194,73,107,0.3); color:#C2496B; font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:0.12em; margin-bottom:14px;">
            ${config.badge || 'Free 15-Min Demo'}
          </span>
          <h2 style="font-size: 28px; font-weight: 800; margin: 0 0 8px; letter-spacing: -0.02em;">${config.title || 'Book Your Free Demo'}</h2>
          <p style="font-size: 14px; color: #C9C7C2; margin: 0; line-height: 1.5;">${config.subtitle || ''}</p>
        </div>
        <form
          class="lp-booking-form"
          data-lp-booking-form="true"
          data-redirect-url="${config.redirectUrl || '/thank-you'}"
          data-assigned-to="${config.assignedTo || ''}"
          data-show-calendar="${config.showCalendar ? 'true' : 'false'}"
          action="/api/lp-booking"
          method="POST"
        >
          ${fieldsHtml}
          ${calendarHtml}
          <button type="submit" class="lp-booking-submit" style="width:100%; padding:16px 22px; background:linear-gradient(135deg, #C2496B 0%, #A93858 100%); color:#FFFFFF; font-size:15px; font-weight:800; letter-spacing:0.02em; border:none; border-radius:14px; cursor:pointer; box-shadow:0 10px 28px rgba(194,73,107,0.4);">
            ${config.buttonText || 'Confirm My Free Demo →'}
          </button>
          <p class="lp-booking-feedback" style="display:none; margin-top:14px; font-size:13px; font-weight:600; text-align:center;"></p>
        </form>
      </div>
    </section>
  `;
}
