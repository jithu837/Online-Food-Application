import { useEffect, useState } from 'react';

export default function ConfirmInline({ label, confirmLabel = 'Confirm', onConfirm, disabled = false, tone = 'default' }) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return undefined;
    const timeout = window.setTimeout(() => setArmed(false), 4000);
    return () => window.clearTimeout(timeout);
  }, [armed]);

  return (
    <button
      type="button"
      className={`button-text ${armed || tone === 'danger' ? 'is-danger' : ''} ${armed ? 'is-armed' : ''}`}
      disabled={disabled}
      onClick={() => {
        if (armed) {
          onConfirm();
          setArmed(false);
        } else {
          setArmed(true);
        }
      }}
    >
      {armed ? confirmLabel : label}
    </button>
  );
}
