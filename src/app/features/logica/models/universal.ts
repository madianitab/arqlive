/**
 * Portas universais: qualquer circuito pode ser refeito só com NAND (ou só com NOR).
 * `converterPara` reescreve uma expressão usando apenas a porta escolhida (lógica pura).
 */
import { No, TipoPorta, lerExpressao, paraTexto } from './portas';

type Alvo = 'NAND' | 'NOR';

const nao = (a: No): No => ({ k: 'porta', tipo: 'NOT', filhos: [a] });
const bin = (tipo: TipoPorta, a: No, b: No): No => ({ k: 'porta', tipo, filhos: [a, b] });
const dobra = (tipo: TipoPorta, fs: No[]): No => fs.slice(1).reduce((acc, f) => bin(tipo, acc, f), fs[0]);

/** Passo 1: só E, OU e NÃO com duas entradas. */
function basico(n: No): No {
  if (n.k !== 'porta') return n;
  const f = n.filhos.map(basico);
  switch (n.tipo) {
    case 'NOT': return nao(f[0]);
    case 'AND': case 'OR': return dobra(n.tipo, f);
    case 'NAND': return nao(dobra('AND', f));
    case 'NOR': return nao(dobra('OR', f));
    case 'XOR': return dobra2xor(f);
    case 'XNOR': return nao(dobra2xor(f));
  }
}
const xor2 = (a: No, b: No): No => bin('AND', bin('OR', a, b), nao(bin('AND', a, b)));
const dobra2xor = (fs: No[]): No => fs.slice(1).reduce((acc, f) => xor2(acc, f), fs[0]);

/** Passo 2: troca cada E, OU e NÃO pelas portas do alvo. */
function trocar(n: No, alvo: Alvo): No {
  if (n.k !== 'porta') return n;
  const f = n.filhos.map(x => trocar(x, alvo));
  const inv = (a: No) => bin(alvo, a, a);                     // NÃO x = x NAND x  (ou x NOR x)
  if (n.tipo === 'NOT') return inv(f[0]);
  const [a, b] = f;
  if (alvo === 'NAND') {
    return n.tipo === 'AND' ? inv(bin('NAND', a, b)) : bin('NAND', inv(a), inv(b));   // OU = (NÃO a) NAND (NÃO b)
  }
  return n.tipo === 'OR' ? inv(bin('NOR', a, b)) : bin('NOR', inv(a), inv(b));        // E = (NÃO a) NOR (NÃO b)
}

/** Expressão reescrita só com NAND ou só com NOR. `null` se a expressão tem erro. */
export function converterPara(expr: string, alvo: Alvo): string | null {
  try {
    return paraTexto(trocar(basico(lerExpressao(expr)), alvo));
  } catch {
    return null;
  }
}
