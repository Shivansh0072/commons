export function BrandLogo({
  size = 'md',
  className = '',
}: {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const dims = {
    sm: 'w-8 h-8',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
  }[size];

  return (
    <img
      src="/logo.jpg"
      alt="NITH Commons"
      className={`${dims} rounded-full object-cover ring-1 ring-white/15 shadow-[0_0_20px_rgba(124,92,252,0.35)] shrink-0 ${className}`}
    />
  );
}
