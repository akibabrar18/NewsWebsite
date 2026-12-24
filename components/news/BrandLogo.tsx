interface BrandLogoProps {
  /**
   * 'auto' switches between light and dark logo using Tailwind `dark:` classes.
   * 'light' forces the navy-black logo (for light surfaces).
   * 'dark' forces the off-white logo (for dark surfaces).
   */
  surface?: 'auto' | 'light' | 'dark';
  /**
   * 'responsive' hides the tagline on small mobile screens (<640px) by showing
   * the compact wordmark on mobile and the full logo with tagline on sm+.
   * 'compact' always shows the wordmark without tagline.
   * 'full' always shows the full logo with tagline.
   */
  variant?: 'responsive' | 'compact' | 'full';
  className?: string;
}

export function BrandLogo({
  surface = 'auto',
  variant = 'responsive',
  className = '',
}: BrandLogoProps) {
  const showLight = surface === 'light' || surface === 'auto';
  const showDark = surface === 'dark' || surface === 'auto';

  const lightVisibility = surface === 'auto' ? 'dark:hidden' : '';
  const darkVisibility = surface === 'auto' ? 'hidden dark:block' : '';

  if (variant === 'compact') {
    return (
      <span className={`inline-flex items-center ${className}`}>
        {showLight && (
          <img
            src="/brand/logo-light-compact.webp"
            alt="The Telecast"
            width={220}
            height={56}
            loading="eager"
            decoding="sync"
            className={`h-9 w-auto object-contain sm:h-10 ${lightVisibility}`}
          />
        )}
        {showDark && (
          <img
            src="/brand/logo-dark-compact.webp"
            alt="The Telecast"
            width={220}
            height={56}
            loading="eager"
            decoding="sync"
            className={`h-9 w-auto object-contain sm:h-10 ${darkVisibility}`}
          />
        )}
      </span>
    );
  }

  if (variant === 'full') {
    return (
      <span className={`inline-flex items-center ${className}`}>
        {showLight && (
          <img
            src="/brand/logo-light.webp"
            alt="The Telecast — News • Analysis • Perspective"
            width={280}
            height={86}
            loading="eager"
            decoding="sync"
            className={`h-14 w-auto object-contain sm:h-16 ${lightVisibility}`}
          />
        )}
        {showDark && (
          <img
            src="/brand/logo-dark.webp"
            alt="The Telecast — News • Analysis • Perspective"
            width={280}
            height={86}
            loading="eager"
            decoding="sync"
            className={`h-14 w-auto object-contain sm:h-16 ${darkVisibility}`}
          />
        )}
      </span>
    );
  }

  // Responsive: compact (no tagline) on mobile <640px, full (with tagline) on sm+
  return (
    <span className={`inline-flex items-center ${className}`}>
      <span className="inline-flex items-center sm:hidden">
        {showLight && (
          <img
            src="/brand/logo-light-compact.webp"
            alt="The Telecast"
            width={180}
            height={46}
            loading="eager"
            decoding="sync"
            className={`h-9 w-auto object-contain ${lightVisibility}`}
          />
        )}
        {showDark && (
          <img
            src="/brand/logo-dark-compact.webp"
            alt="The Telecast"
            width={180}
            height={46}
            loading="eager"
            decoding="sync"
            className={`h-9 w-auto object-contain ${darkVisibility}`}
          />
        )}
      </span>

      <span className="hidden items-center sm:inline-flex">
        {showLight && (
          <img
            src="/brand/logo-light.webp"
            alt="The Telecast — News • Analysis • Perspective"
            width={280}
            height={86}
            loading="eager"
            decoding="sync"
            className={`h-14 w-auto object-contain md:h-16 ${lightVisibility}`}
          />
        )}
        {showDark && (
          <img
            src="/brand/logo-dark.webp"
            alt="The Telecast — News • Analysis • Perspective"
            width={280}
            height={86}
            loading="eager"
            decoding="sync"
            className={`h-14 w-auto object-contain md:h-16 ${darkVisibility}`}
          />
        )}
      </span>
    </span>
  );
}
