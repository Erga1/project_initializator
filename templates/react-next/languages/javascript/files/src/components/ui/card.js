import { cn } from '../../lib/utils.js';

export function Card({ title, description, children, className }) {
  return (
    <article className={cn('card', className)}>
      <h3>{title}</h3>
      {description ? <p>{description}</p> : null}
      {children}
    </article>
  );
}
