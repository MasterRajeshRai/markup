import React from 'react';

interface BrandLogoProps {
  logoUrl?: string;
  logoDarkUrl?: string;
  alt?: string;
  textClassName?: string;
  imgClassName?: string;
}

/**
 * Renders the backend-uploaded site logo (with optional dark-mode variant)
 * and falls back cleanly to the plain "DEEVARS" wordmark when none is uploaded.
 */
export function BrandLogo({
  logoUrl,
  logoDarkUrl,
  alt = 'DEEVARS',
  textClassName = 'text-xl sm:text-[22px]',
  imgClassName = 'h-9 w-auto max-w-[180px]',
}: BrandLogoProps) {
  const lightSrc = logoUrl?.trim() || '';
  const darkSrc = logoDarkUrl?.trim() || '';
  const hasAnyImage = Boolean(lightSrc || darkSrc);

  if (hasAnyImage) {
    const resolvedLight = lightSrc || darkSrc;
    const resolvedDark = darkSrc || lightSrc;

    if (resolvedLight === resolvedDark) {
      return (
        <img
          src={resolvedLight}
          alt={alt}
          className={`object-contain ${imgClassName}`}
        />
      );
    }

    return (
      <>
        <img
          src={resolvedLight}
          alt={alt}
          className={`object-contain dark:hidden ${imgClassName}`}
        />
        <img
          src={resolvedDark}
          alt={alt}
          className={`object-contain hidden dark:block ${imgClassName}`}
        />
      </>
    );
  }

  return (
    <span
      className={`font-display font-extrabold tracking-[0.06em] uppercase leading-none text-[#00296b] dark:text-white transition-colors ${textClassName}`}
    >
      DEEVARS
    </span>
  );
}
