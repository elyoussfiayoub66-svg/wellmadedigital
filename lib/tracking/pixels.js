// Shared Pixel Configuration Defaults & Runtime Helpers

export const PIXEL_STORAGE_KEY = 'wellmade_pixel_config_v1';

export const DEFAULT_PIXEL_CONFIG = {
  id: null,
  facebook: {
    enabled: true,
    mode: 'id', // 'id' | 'code'
    pixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || '1405985668164595',
    customCode: '',
  },
  tiktok: {
    enabled: false,
    mode: 'id', // 'id' | 'code'
    pixelId: '',
    customCode: '',
  },
  events: {
    view_content: {
      enabled: true,
      fbEvent: 'ViewContent',
      ttEvent: 'ViewContent',
    },
    submit_information: {
      enabled: true,
      fbEvent: 'Lead',
      ttEvent: 'SubmitForm',
    },
    book_meetings: {
      enabled: true,
      fbEvent: 'Schedule',
      ttEvent: 'Schedule',
    },
  },
};

export const EVENT_DEFINITIONS = [
  {
    key: 'view_content',
    title: 'View Content',
    description: 'Fires when a visitor views a landing page, service page, or key content.',
    fbOptions: ['ViewContent', 'PageView', 'Lead', 'Custom:Content_View'],
    ttOptions: ['ViewContent', 'PageView', 'ClickButton', 'Custom:Content_View'],
  },
  {
    key: 'submit_information',
    title: 'Submit Information',
    description: 'Fires when a visitor submits a contact, qualification, or lead capture form.',
    fbOptions: ['Lead', 'CompleteRegistration', 'SubmitApplication', 'Contact', 'Custom:Form_Submit'],
    ttOptions: ['SubmitForm', 'CompleteRegistration', 'Contact', 'Lead', 'Custom:Form_Submit'],
  },
  {
    key: 'book_meetings',
    title: 'Book Meetings',
    description: 'Fires when a visitor schedules a demo, consultation, or discovery call.',
    fbOptions: ['Schedule', 'Lead', 'CompleteRegistration', 'Custom:Demo_Booked'],
    ttOptions: ['Schedule', 'Contact', 'SubmitForm', 'CompleteRegistration', 'Custom:Demo_Booked'],
  },
];

export function mergePixelConfig(raw) {
  if (!raw || typeof raw !== 'object') return structuredClone(DEFAULT_PIXEL_CONFIG);
  return {
    id: raw.id ?? null,
    facebook: {
      ...DEFAULT_PIXEL_CONFIG.facebook,
      ...(raw.facebook || {}),
    },
    tiktok: {
      ...DEFAULT_PIXEL_CONFIG.tiktok,
      ...(raw.tiktok || {}),
    },
    events: {
      view_content: {
        ...DEFAULT_PIXEL_CONFIG.events.view_content,
        ...(raw.events?.view_content || {}),
      },
      submit_information: {
        ...DEFAULT_PIXEL_CONFIG.events.submit_information,
        ...(raw.events?.submit_information || {}),
      },
      book_meetings: {
        ...DEFAULT_PIXEL_CONFIG.events.book_meetings,
        ...(raw.events?.book_meetings || {}),
      },
    },
  };
}

export function getActivePixelConfig() {
  if (typeof window === 'undefined') return DEFAULT_PIXEL_CONFIG;
  if (window.__WELLMADE_PIXEL_CONFIG__) {
    return window.__WELLMADE_PIXEL_CONFIG__;
  }
  try {
    const saved = window.localStorage.getItem(PIXEL_STORAGE_KEY);
    if (saved) {
      const parsed = mergePixelConfig(JSON.parse(saved));
      window.__WELLMADE_PIXEL_CONFIG__ = parsed;
      return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_PIXEL_CONFIG;
}

export function setActivePixelConfig(config) {
  const merged = mergePixelConfig(config);
  if (typeof window !== 'undefined') {
    window.__WELLMADE_PIXEL_CONFIG__ = merged;
    try {
      window.localStorage.setItem(PIXEL_STORAGE_KEY, JSON.stringify(merged));
    } catch {
      // Ignore storage errors
    }
  }
  return merged;
}

/**
 * Strips outer <script>...</script> tags so raw pasted pixel code can be executed cleanly.
 */
export function extractExecutableJs(rawCode) {
  if (!rawCode) return '';
  let code = rawCode.trim();
  // Remove noscript blocks if pasted alongside script
  code = code.replace(/<noscript[\s\S]*?<\/noscript>/gi, '');
  // Extract inner content of <script> tags if present
  const scriptMatches = [...code.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)];
  if (scriptMatches.length > 0) {
    return scriptMatches
      .map((m) => m[1]?.trim())
      .filter(Boolean)
      .join('\n');
  }
  return code;
}

/**
 * Fires a configured pixel event across Facebook (Meta) and TikTok pixels.
 * @param {'view_content' | 'submit_information' | 'book_meetings'} eventKey
 * @param {object} payload
 * @returns {{ facebook: string | null, tiktok: string | null }}
 */
export function trackPixelEvent(eventKey, payload = {}) {
  const result = { facebook: null, tiktok: null };
  if (typeof window === 'undefined') return result;

  const config = getActivePixelConfig();
  const eventCfg = config.events?.[eventKey];
  if (!eventCfg || !eventCfg.enabled) return result;

  // Facebook (Meta) Pixel
  if (config.facebook?.enabled && eventCfg.fbEvent) {
    const fbEventName = eventCfg.fbEvent;
    const isCustom = fbEventName.startsWith('Custom:');
    const cleanName = isCustom ? fbEventName.replace('Custom:', '') : fbEventName;

    if (typeof window.fbq === 'function') {
      if (isCustom) {
        window.fbq('trackCustom', cleanName, payload);
      } else {
        window.fbq('track', cleanName, payload);
      }
      result.facebook = cleanName;
    }
  }

  // TikTok Pixel
  if (config.tiktok?.enabled && eventCfg.ttEvent) {
    const ttEventName = eventCfg.ttEvent;
    const cleanName = ttEventName.startsWith('Custom:')
      ? ttEventName.replace('Custom:', '')
      : ttEventName;

    if (typeof window.ttq?.track === 'function') {
      window.ttq.track(cleanName, payload);
      result.tiktok = cleanName;
    }
  }

  return result;
}

export function trackAllPageViews() {
  if (typeof window === 'undefined') return;
  const config = getActivePixelConfig();

  if (config.facebook?.enabled && typeof window.fbq === 'function') {
    window.fbq('track', 'PageView');
  }
  if (config.tiktok?.enabled && typeof window.ttq?.page === 'function') {
    window.ttq.page();
  }
}
