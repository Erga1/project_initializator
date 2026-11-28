import { cn } from '../../lib/utils.js';

export function Button({ variant = 'primary', className, type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={cn('ui-button', `ui-button--${variant}`, className)}
      {...props}
    />
  );
}
