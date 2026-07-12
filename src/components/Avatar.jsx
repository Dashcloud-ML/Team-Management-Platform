/** Avatar: uploaded image if present, otherwise colored initials. */
const COLORS = ['bg-brand-600', 'bg-green-600', 'bg-purple-600', 'bg-amber-600', 'bg-rose-600'];

export default function Avatar({ user, size = 'md' }) {
  const sizes = { sm: 'h-7 w-7 text-xs', md: 'h-9 w-9 text-sm', lg: 'h-20 w-20 text-2xl' };
  if (user?.avatar) {
    return <img src={user.avatar} alt={user.name} className={`${sizes[size]} rounded-full object-cover`} />;
  }
  const initials = (user?.name || '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const color = COLORS[(user?.id || 0) % COLORS.length];
  return (
    <span className={`${sizes[size]} ${color} flex items-center justify-center rounded-full font-bold text-white`}>
      {initials}
    </span>
  );
}
