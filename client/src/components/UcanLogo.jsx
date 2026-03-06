export default function UcanLogo({ size = 'md' }) {
  const sizes = {
    sm: { icon: 'w-7 h-7 text-xs', name: 'text-base', sub: 'text-[9px]' },
    md: { icon: 'w-9 h-9 text-sm', name: 'text-lg', sub: 'text-[9px]' },
    lg: { icon: 'w-12 h-12 text-lg', name: 'text-2xl', sub: 'text-[10px]' },
  };
  const s = sizes[size] || sizes.md;

  return (
    <div className="flex items-center gap-2.5">
      <div className={`${s.icon} bg-[#e71c24] rounded-lg flex items-center justify-center text-white font-black flex-shrink-0 shadow-sm`}>
        U
      </div>
      <div className="flex flex-col leading-tight">
        <span className={`${s.name} font-black text-gray-900 tracking-tight leading-none`}>
          U<span className="text-[#e71c24]">can</span>
        </span>
        <span className={`${s.sub} font-semibold text-gray-400 uppercase tracking-widest`}>
          Make it happen
        </span>
      </div>
    </div>
  );
}
