'use client';

import React, { useEffect, useRef } from 'react';

interface ExecutableAdHtmlProps {
  html: string;
  className?: string;
}

/**
 * Safely mounts arbitrary custom HTML ad markup and converts inert `<script>` tags
 * into real executable DOM `<script>` elements so third-party ad tags, GAM scripts,
 * and sponsor widgets actually execute in the browser.
 */
export function ExecutableAdHtml({ html, className = '' }: ExecutableAdHtmlProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // Reset and inject HTML
    el.innerHTML = html;

    // Re-create every <script> node so the browser executes it
    const scripts = Array.from(el.querySelectorAll('script'));
    for (const oldScript of scripts) {
      const newScript = document.createElement('script');
      for (const attr of Array.from(oldScript.attributes)) {
        newScript.setAttribute(attr.name, attr.value);
      }
      if (oldScript.textContent) {
        newScript.textContent = oldScript.textContent;
      }
      oldScript.parentNode?.replaceChild(newScript, oldScript);
    }

    return () => {
      if (el) {
        el.innerHTML = '';
      }
    };
  }, [html]);

  return <div ref={containerRef} className={className} />;
}
