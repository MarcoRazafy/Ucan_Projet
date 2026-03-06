import { getInitials } from '../utils/helpers';

export default function Avatar({ name, size = 'md', className = '' }) {
  const sizes = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-9 h-9 text-sm',
    lg: 'w-11 h-11 text-base',
    xl: 'w-14 h-14 text-lg',
  };
  return (
    <div className={`${sizes[size] || sizes.md} rounded-full bg-gradient-to-br from-[#e71c24] to-[#bf1f25] text-white flex items-center justify-center font-bold flex-shrink-0 shadow-sm ${className}`}>
      {getInitials(name)}
    </div>
  );
}
