import { useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackIcon = 'image',
  fallbackLabel,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-light-primary-container to-light-secondary text-light-on-primary-container ${className}`}
      >
        <span className="material-symbols-outlined text-headline-sm opacity-90" aria-hidden="true">
          {fallbackIcon}
        </span>
        {fallbackLabel && (
          <span className="mt-1 px-1 text-center font-label text-[10px] leading-tight opacity-90">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
