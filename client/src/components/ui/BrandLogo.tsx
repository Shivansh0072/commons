export function BrandLogo({
  size = 'md',
  className = '',
}: {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const dims = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
  }[size];

  // Authentic iOS App Icon squircle silhouette (`rounded-[24%]`) showcasing the crisp white blue-green C mark
  return (
    <img
      src="/logo.jpg"
      alt="NITH Commons"
      className={`${dims} rounded-[24%] object-cover bg-white ring-1 ring-slate-900/10 dark:ring-white/20 shadow-[0_6px_20px_rgba(14,165,233,0.28)] shrink-0 ${className}`}
    />
  );
}
