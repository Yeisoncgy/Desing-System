import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';
import { esSimbolo, teclaLocal } from '../lib/teclas';

/*
 * Tecla. Se escribe siempre con «Ctrl», «Alt» y «Mayús»: en un Mac se leen ⌘, ⌥ y ⇧.
 *
 *   <Tecla>Esc</Tecla>
 *   <Teclas teclas={['Ctrl', 'K']} />
 */
export function Tecla({
  className,
  tamano = 'md',
  children,
  ...props
}: ComponentProps<'kbd'> & { tamano?: 'sm' | 'md' }) {
  const texto = typeof children === 'string' ? teclaLocal(children) : children;
  return (
    <kbd
      className={cn('ob-tecla', tamano === 'sm' && 'ob-tecla--sm', className)}
      data-simbolo={typeof texto === 'string' && esSimbolo(texto) ? '' : undefined}
      {...props}
    >
      {texto}
    </kbd>
  );
}

export function Teclas({
  teclas,
  tamano = 'sm',
  className,
}: {
  teclas: readonly string[];
  tamano?: 'sm' | 'md';
  className?: string;
}) {
  return (
    <span className={cn('ob-teclas', className)}>
      {teclas.map((t) => (
        <Tecla key={t} tamano={tamano}>
          {t}
        </Tecla>
      ))}
    </span>
  );
}
