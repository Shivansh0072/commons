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
      className={`${dims} rounded-[22%] object-cover bg-white ring-1 ring-black/[0.08] dark:ring-white/[0.14] shadow-sm shrink-0 ${className}`}
    />
  );
}
