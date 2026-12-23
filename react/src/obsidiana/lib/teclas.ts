/*
 * Teclas: se escriben siempre con «Ctrl», «Alt» y «Mayús»; en un Mac se leen ⌘, ⌥ y ⇧, igual que en
 * el catálogo.
 */
const plataforma =
  (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ||
  navigator.platform ||
  '';

export const esMac = /mac|iphone|ipad/i.test(plataforma);

const EN_MAC: Record<string, string> = { Ctrl: '⌘', Alt: '⌥', Mayús: '⇧' };

/** El nombre con el que se muestra una tecla en este equipo. */
export const teclaLocal = (tecla: string): string => (esMac && EN_MAC[tecla]) || tecla;

/** Una flecha o un ⌘: la letra de código no los trae y se piden a la del sistema. */
export const esSimbolo = (texto: string): boolean =>
  texto.length === 1 && !/[\p{L}\p{N}]/u.test(texto);

/** «Ctrl E» como se lee en el atajo de un menú: ⌘E en un Mac, Ctrl E en el resto. */
export const atajoLocal = (atajo: string): string =>
  atajo.trim().split(/\s+/).map(teclaLocal).join(esMac ? '' : ' ');
