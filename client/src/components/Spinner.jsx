export default function Spinner({ size = 'sm', color = 'white' }) {
  const sz = size === 'sm' ? 'w-4 h-4' : size === 'md' ? 'w-6 h-6' : 'w-8 h-8';
  const cl = color === 'white' ? 'border-white/30 border-t-white' : 'border-gray-300 border-t-[#C0392B]';
  return <div className={`${sz} rounded-full border-2 ${cl} animate-spin flex-shrink-0`} />;
}
