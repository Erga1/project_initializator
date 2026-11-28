import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface CardProps {
  title: string;
  description?: string;
  children?: ReactNode;
  className?: string;
}

export function Card({ title, description, children, className }: CardProps) {
  return (
    <article className={cn('card', className)}>
      <h3>{title}</h3>
      {description ? <p>{description}</p> : null}
      {children}
    </article>
  );
}
