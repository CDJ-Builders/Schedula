import type { HTMLAttributes } from 'react';
import styles from './Card.module.css';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  surface?: 'default' | 'raised' | 'inset';
}

export function Card({ surface = 'default', className, children, ...rest }: CardProps) {
  const classes = [styles.card, surface !== 'default' ? styles[surface] : '', className ?? '']
    .filter(Boolean)
    .join(' ');
  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  );
}
