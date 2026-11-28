import { cn } from '@/lib/utils';

export function Button({ variant = 'primary', type = 'button', className, ...props }) {
  return (
    <button type={type} className={cn('button', `button--${variant}`, className)} {...props} />
  );
}
