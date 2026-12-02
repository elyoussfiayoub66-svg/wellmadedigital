'use client';

import { useEffect, useState, useCallback } from 'react';
import Script from 'next/script';
import {
  DEFAULT_PIXEL_CONFIG,
  PIXEL_STORAGE_KEY,
  extractExecutableJs,
  mergePixelConfig,
  setActivePixelConfig,
} from '@/lib/tracking/pixels';

export default function PixelManager() {
  const [config, setConfig] = useState(null);

  const loadConfig = useCallback(async () => {
    let localConfig = null;
    try {
      const saved = window.localStorage.getItem(PIXEL_STORAGE_KEY);
      if (saved) localConfig = mergePixelConfig(JSON.parse(saved));
    } catch {
      // Ignore storage errors
    }

    try {
      const res = await fetch('/api/pixels', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data.dbTableMissing && localConfig) {
          setConfig(setActivePixelConfig(localConfig));
          return;
        }
        if (data.config) {
          setConfig(setActivePixelConfig(data.config));
          return;
        }
      }
    } catch {
      // Fallback to localStorage / defaults
    }

    setConfig(setActivePixelConfig(localConfig || DEFAULT_PIXEL_CONFIG));
  }, []);

  useEffect(() => {
    loadConfig();

    const handleUpdate = (e) => {
      if (e?.detail) {
        setConfig(setActivePixelConfig(e.detail));
      } else {
        loadConfig();
      }
    };

    window.addEventListener('pixel-config-updated', handleUpdate);
    return () => window.removeEventListener('pixel-config-updated', handleUpdate);
  }, [loadConfig]);

  // Execute custom code snippets when mode === 'code'
  useEffect(() => {
    if (!config) return;

    const injectCustomScript = (id, rawCode) => {
      const js = extractExecutableJs(rawCode);
      if (!js) return;
      const existing = document.getElementById(id);
      if (existing) existing.remove();

      const script = document.createElement('script');
      script.id = id;
      script.type = 'text/javascript';
      script.text = js;
      document.head.appendChild(script);
    };

    if (config.facebook?.enabled && config.facebook?.mode === 'code' && config.facebook?.customCode) {
      injectCustomScript('custom-fb-pixel-script', config.facebook.customCode);
    }

    if (config.tiktok?.enabled && config.tiktok?.mode === 'code' && config.tiktok?.customCode) {
      injectCustomScript('custom-tt-pixel-script', config.tiktok.customCode);
    }
  }, [config]);

  if (!config) return null;

  const fbById =
    config.facebook?.enabled &&
    config.facebook?.mode === 'id' &&
    Boolean(config.facebook?.pixelId?.trim());

  const ttById =
    config.tiktok?.enabled &&
    config.tiktok?.mode === 'id' &&
    Boolean(config.tiktok?.pixelId?.trim());

  const fbPixelId = config.facebook?.pixelId?.trim();
  const ttPixelId = config.tiktok?.pixelId?.trim();

  return (
    <>
      {fbById && (
        <Script
          id={`meta-pixel-${fbPixelId}`}
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${fbPixelId.replace(/'/g, '')}');
            `,
          }}
        />
      )}

      {ttById && (
        <Script
          id={`tiktok-pixel-${ttPixelId}`}
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              !function (w, d, t) {
                w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=document.createElement("script");n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=document.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};
                ttq.load('${ttPixelId.replace(/'/g, '')}');
                ttq.page();
              }(window, document, 'ttq');
            `,
          }}
        />
      )}
    </>
  );
}
