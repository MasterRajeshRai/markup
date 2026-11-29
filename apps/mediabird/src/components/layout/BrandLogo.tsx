'use client';

import React, { useState, useEffect } from 'react';

export interface BrandLogoProps {
  initialUrl?: string;
  alt?: string;
  className?: string;
  fallbackText?: React.ReactNode;
}

export function BrandLogo({
  initialUrl = '',
  alt = 'Media Bird Magazine',
  className = '',
  fallbackText = null,
}: BrandLogoProps) {
  const [src, setSrc] = useState(initialUrl);
  const [failed, setFailed] = useState(false);
  const [triedFallback, setTriedFallback] = useState(false);

  useEffect(() => {
    setSrc(initialUrl);
    setFailed(false);
    setTriedFallback(false);
  }, [initialUrl]);

  if (!src || failed) {
    return <>{fallbackText}</>;
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => {
        if (!triedFallback && src.includes('media.mediabirdmag.com')) {
          const filename = src.split('/').pop();
          if (filename) {
            setTriedFallback(true);
            setSrc(`https://api.mediabirdmag.com/uploads/branding/${filename}`);
            return;
          }
        }
        setFailed(true);
      }}
    />
  );
}
