export default function UcanLogo({ size = 'md' }) {
  const sizes = {
    sm: { icon: 'w-7 h-7 text-xs', name: 'text-base', sub: 'text-[9px]' },
    md: { icon: 'w-9 h-9 text-sm', name: 'text-lg', sub: 'text-[9px]' },
    lg: { icon: 'w-12 h-12 text-lg', name: 'text-2xl', sub: 'text-[10px]' },
  };
  const s = sizes[size] || sizes.md;

  return (
    <div className="flex items-center gap-2.5">
      <div className={`${s.icon} w-full flex items-center justify-center`}>
        <img src="/public/logo3.png" alt="" />
      </div>
    </div>
  );
}
