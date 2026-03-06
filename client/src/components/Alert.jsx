import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleCheck, faTriangleExclamation, faXmark } from '@fortawesome/free-solid-svg-icons';

export default function Alert({ type = 'error', children, onClose }) {
  const classes = {
    error: 'alert-error',
    success: 'alert-success',
    warn: 'alert-warn',
  };
  const icons = {
    error: faTriangleExclamation,
    success: faCircleCheck,
    warn: faTriangleExclamation,
  };
  return (
    <div className={`${classes[type]} mb-4`}>
      <FontAwesomeIcon icon={icons[type]} className="flex-shrink-0" />
      <span className="flex-1">{children}</span>
      {onClose && (
        <button onClick={onClose} className="ml-auto text-current opacity-60 hover:opacity-100 transition-opacity">
          <FontAwesomeIcon icon={faXmark} />
        </button>
      )}
    </div>
  );
}
