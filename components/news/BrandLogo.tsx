import Image from 'next/image';

interface BrandLogoProps {
  /**
   * 'auto' switches between light and dark logo using Tailwind `dark:` classes.
   * 'light' forces the navy-black logo (for light surfaces).
   * 'dark' forces the off-white logo (for dark surfaces such as the footer).
   */
  surface?: 'auto' | 'light' | 'dark';
  /**
   * 'responsive' hides the tagline on small mobile screens (<640px) by showing
   * the compact wordmark on mobile and the full logo with tagline on sm+.
   * 'compact' always shows the wordmark without tagline.
   * 'full' always shows the full logo with tagline.
   */
  variant?: 'responsive' | 'compact' | 'full';
  priority?: boolean;
  className?: string;
}

export function BrandLogo({
  surface = 'auto',
  variant = 'responsive',
  priority = false,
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
          <Image
            src="/brand/logo-light-compact.webp"
            alt="The Telecast"
            width={220}
            height={56}
            priority={priority}
            sizes="220px"
            className={`h-9 w-auto object-contain sm:h-10 ${lightVisibility}`}
          />
        )}
        {showDark && (
          <Image
            src="/brand/logo-dark-compact.webp"
            alt="The Telecast"
            width={220}
            height={56}
            priority={priority}
            sizes="220px"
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
          <Image
            src="/brand/logo-light.webp"
            alt="The Telecast — News • Analysis • Perspective"
            width={280}
            height={86}
            priority={priority}
            sizes="(max-width: 640px) 200px, 280px"
            className={`h-14 w-auto object-contain sm:h-16 ${lightVisibility}`}
          />
        )}
        {showDark && (
          <Image
            src="/brand/logo-dark.webp"
            alt="The Telecast — News • Analysis • Perspective"
            width={280}
            height={86}
            priority={priority}
            sizes="(max-width: 640px) 200px, 280px"
            className={`h-14 w-auto object-contain sm:h-16 ${darkVisibility}`}
          />
        )}
      </span>
    );
  }

  // Responsive: compact (no tagline) on mobile <640px, full (with tagline) on sm+
  return (
    <span className={`inline-flex items-center ${className}`}>
      {/* Mobile compact logo (tagline hidden where too small to read) */}
      <span className="inline-flex items-center sm:hidden">
        {showLight && (
          <Image
            src="/brand/logo-light-compact.webp"
            alt="The Telecast"
            width={180}
            height={46}
            priority={priority}
            sizes="180px"
            className={`h-9 w-auto object-contain ${lightVisibility}`}
          />
        )}
        {showDark && (
          <Image
            src="/brand/logo-dark-compact.webp"
            alt="The Telecast"
            width={180}
            height={46}
            priority={priority}
            sizes="180px"
            className={`h-9 w-auto object-contain ${darkVisibility}`}
          />
        )}
      </span>

      {/* Tablet / Desktop full logo with tagline */}
      <span className="hidden items-center sm:inline-flex">
        {showLight && (
          <Image
            src="/brand/logo-light.webp"
            alt="The Telecast — News • Analysis • Perspective"
            width={280}
            height={86}
            priority={priority}
            sizes="280px"
            className={`h-14 w-auto object-contain md:h-16 ${lightVisibility}`}
          />
        )}
        {showDark && (
          <Image
            src="/brand/logo-dark.webp"
            alt="The Telecast — News • Analysis • Perspective"
            width={280}
            height={86}
            priority={priority}
            sizes="280px"
            className={`h-14 w-auto object-contain md:h-16 ${darkVisibility}`}
          />
        )}
      </span>
    </span>
  );
}
