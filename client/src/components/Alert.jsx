export default function Alert({ type = 'error', children, onClose }) {
  const classes = {
    error: 'alert-error',
    success: 'alert-success',
    warn: 'alert-warn',
  };
  const icons = { error: '⚠', success: '✓', warn: '⚠' };
  return (
    <div className={`${classes[type]} mb-4`}>
      <span>{icons[type]}</span>
      <span className="flex-1">{children}</span>
      {onClose && (
        <button onClick={onClose} className="ml-auto text-current opacity-60 hover:opacity-100">✕</button>
      )}
    </div>
  );
}
