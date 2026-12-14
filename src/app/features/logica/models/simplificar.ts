/**
 * Simplificação e equivalência de expressões booleanas (lógica pura).
 * A simplificação usa o método de Quine-McCluskey (até 5 variáveis): acha os implicantes primos
 * e escolhe a menor soma de produtos que cobre todas as linhas com saída 1.
 */
import { Bit, MAX_VARIAVEIS, avaliarCircuito, combinacoes, compilar, expressaoDeTabela } from './portas';

/** Padrão de um termo produto: '1' = variável, '0' = variável negada, '-' = não aparece. */
type Padrao = string;

function combinar(a: Padrao, b: Padrao): Padrao | null {
  let dif = -1;
  for (let i = 0; i < a.length; i++) {
    if (a[i] === b[i]) continue;
    if (a[i] === '-' || b[i] === '-' || dif >= 0) return null;
    dif = i;
  }
  return dif < 0 ? null : a.slice(0, dif) + '-' + a.slice(dif + 1);
}

/** Implicantes primos de um conjunto de linhas com saída 1. */
export function implicantesPrimos(n: number, uns: number[]): Padrao[] {
  let atuais = new Set(uns.map(m => m.toString(2).padStart(n, '0')));
  const primos = new Set<Padrao>();
  while (atuais.size) {
    const lista = [...atuais];
    const usados = new Set<Padrao>();
    const proximos = new Set<Padrao>();
    for (let i = 0; i < lista.length; i++) {
      for (let j = i + 1; j < lista.length; j++) {
        const c = combinar(lista[i], lista[j]);
        if (c) { proximos.add(c); usados.add(lista[i]); usados.add(lista[j]); }
      }
    }
    lista.forEach(p => { if (!usados.has(p)) primos.add(p); });
    atuais = proximos;
  }
  return [...primos].sort();
}

const cobre = (p: Padrao, m: number, n: number) => {
  const bits = m.toString(2).padStart(n, '0');
  return [...p].every((c, i) => c === '-' || c === bits[i]);
};
const literais = (p: Padrao) => [...p].filter(c => c !== '-').length;

/** Para funções grandes: escolhe sempre o implicante que cobre mais linhas ainda descobertas. */
function coberturaGulosa(uns: number[], primos: Padrao[], cobertura: number[][]): Padrao[] {
  const faltam = new Set(uns);
  const escolhidos: Padrao[] = [];
  while (faltam.size) {
    let melhor = 0, ganho = -1;
    cobertura.forEach((c, i) => {
      const g = c.filter(m => faltam.has(m)).length;
      if (g > ganho || (g === ganho && literais(primos[i]) < literais(primos[melhor]))) { ganho = g; melhor = i; }
    });
    escolhidos.push(primos[melhor]);
    cobertura[melhor].forEach(m => faltam.delete(m));
  }
  return escolhidos;
}

/** Menor conjunto de implicantes que cobre todas as linhas (desempate: menos literais). */
function melhorCobertura(n: number, uns: number[], primos: Padrao[]): Padrao[] {
  const cobertura = primos.map(p => uns.filter(m => cobre(p, m, n)));
  if (primos.length > 16) return coberturaGulosa(uns, primos, cobertura);
  for (let k = 1; k <= primos.length; k++) {
    let melhor: number[] | null = null;
    let melhorLit = Infinity;
    const escolha: number[] = [];
    const busca = (ini: number) => {
      if (escolha.length === k) {
        const cob = new Set(escolha.flatMap(i => cobertura[i]));
        if (cob.size === uns.length) {
          const lit = escolha.reduce((s, i) => s + literais(primos[i]), 0);
          if (lit < melhorLit) { melhorLit = lit; melhor = [...escolha]; }
        }
        return;
      }
      for (let i = ini; i < primos.length; i++) { escolha.push(i); busca(i + 1); escolha.pop(); }
    };
    busca(0);
    if (melhor) return (melhor as number[]).map(i => primos[i]);
  }
  return primos;
}

/** Menor soma de produtos para a função (mesma convenção de `expressaoDeTabela` nas funções constantes). */
export function minimizar(variaveis: string[], saidas: Bit[]): string {
  const n = variaveis.length;
  const uns = saidas.map((s, i) => (s === 1 ? i : -1)).filter(i => i >= 0);
  if (uns.length === 0 || uns.length === 2 ** n) return expressaoDeTabela(variaveis, saidas);
  const cobertura = melhorCobertura(n, uns, implicantesPrimos(n, uns));
  const termos = cobertura.map(p => [...p].map((c, i) => (c === '1' ? variaveis[i] : c === '0' ? '!' + variaveis[i] : '')).filter(Boolean).join(' & '));
  return termos.map(t => (termos.length > 1 && t.includes('&') ? `(${t})` : t)).join(' | ');
}

export interface Simplificacao {
  /** Expressão simplificada (soma de produtos). */
  texto: string;
  portasAntes: number;
  portasDepois: number;
  /** Já estava simples? (não há ganho) */
  jaSimples: boolean;
}

/** Simplifica a expressão. `null` se ela tiver erro. */
export function simplificar(expr: string): Simplificacao | null {
  const r = compilar(expr);
  if (!r.ok) return null;
  const texto = minimizar(r.circuito.variaveis, r.tabela.map(l => l.saida));
  const depois = compilar(texto);
  if (!depois.ok) return null;
  return {
    texto, portasAntes: r.portas, portasDepois: depois.portas,
    jaSimples: depois.portas >= r.portas,
  };
}

export interface Comparacao {
  ok: boolean;
  erro?: string;
  iguais?: boolean;
  /** Primeira combinação de entradas em que as duas expressões diferem. */
  contraexemplo?: { valores: Record<string, Bit>; a: Bit; b: Bit };
}

/** Compara duas expressões em todas as combinações de entrada (variáveis de uma e da outra juntas). */
export function compararExpressoes(a: string, b: string): Comparacao {
  const ra = compilar(a), rb = compilar(b);
  if (!ra.ok) return { ok: false, erro: ra.erro };
  if (!rb.ok) return { ok: false, erro: rb.erro };
  const vars = [...new Set([...ra.circuito.variaveis, ...rb.circuito.variaveis])].sort();
  if (vars.length > MAX_VARIAVEIS) return { ok: false, erro: `Use no máximo ${MAX_VARIAVEIS} variáveis.` };
  for (const l of combinacoes(vars.length)) {
    const v: Record<string, Bit> = {};
    vars.forEach((nome, i) => (v[nome] = l[i]));
    const va = avaliarCircuito(ra.circuito, v)[ra.circuito.saida];
    const vb = avaliarCircuito(rb.circuito, v)[rb.circuito.saida];
    if (va !== vb) return { ok: true, iguais: false, contraexemplo: { valores: v, a: va, b: vb } };
  }
  return { ok: true, iguais: true };
}

/** Duas expressões são equivalentes se têm a mesma saída para todas as combinações de entrada. */
export function equivalentes(a: string, b: string): { ok: boolean; erro?: string; iguais?: boolean } {
  const { ok, erro, iguais } = compararExpressoes(a, b);
  return { ok, erro, iguais };
}

export interface Teorema { grupo: string; nome: string; esquerda: string; direita: string }

/** Teoremas booleanos e de De Morgan (cada um é conferido pelo compilador nos testes). */
export const TEOREMAS: Teorema[] = [
  { grupo: 'Uma variável', nome: 'Multiplicação por 0', esquerda: 'A & 0', direita: '0' },
  { grupo: 'Uma variável', nome: 'Identidade da multiplicação', esquerda: 'A & 1', direita: 'A' },
  { grupo: 'Uma variável', nome: 'Idempotência da multiplicação', esquerda: 'A & A', direita: 'A' },
  { grupo: 'Uma variável', nome: 'Complemento da multiplicação', esquerda: 'A & !A', direita: '0' },
  { grupo: 'Uma variável', nome: 'Identidade da adição', esquerda: 'A | 0', direita: 'A' },
  { grupo: 'Uma variável', nome: 'Soma com 1', esquerda: 'A | 1', direita: '1' },
  { grupo: 'Uma variável', nome: 'Idempotência da adição', esquerda: 'A | A', direita: 'A' },
  { grupo: 'Uma variável', nome: 'Complemento da adição', esquerda: 'A | !A', direita: '1' },
  { grupo: 'Uma variável', nome: 'Dupla negação', esquerda: '!!A', direita: 'A' },
  { grupo: 'Propriedades', nome: 'Comutativa da E', esquerda: 'A & B', direita: 'B & A' },
  { grupo: 'Propriedades', nome: 'Comutativa da OU', esquerda: 'A | B', direita: 'B | A' },
  { grupo: 'Propriedades', nome: 'Associativa da E', esquerda: 'A & (B & C)', direita: '(A & B) & C' },
  { grupo: 'Propriedades', nome: 'Associativa da OU', esquerda: 'A | (B | C)', direita: '(A | B) | C' },
  { grupo: 'Propriedades', nome: 'Distributiva da E sobre a OU', esquerda: 'A & (B | C)', direita: '(A & B) | (A & C)' },
  { grupo: 'Propriedades', nome: 'Distributiva da OU sobre a E', esquerda: 'A | (B & C)', direita: '(A | B) & (A | C)' },
  { grupo: 'Mais de uma variável', nome: 'Absorção', esquerda: 'A | (A & B)', direita: 'A' },
  { grupo: 'Mais de uma variável', nome: 'Absorção (produto)', esquerda: 'A & (A | B)', direita: 'A' },
  { grupo: 'Mais de uma variável', nome: 'Elimina a variável negada', esquerda: 'A | (!A & B)', direita: 'A | B' },
  { grupo: 'Mais de uma variável', nome: 'Consenso', esquerda: '(A & B) | (!A & C) | (B & C)', direita: '(A & B) | (!A & C)' },
  { grupo: 'De Morgan', nome: 'De Morgan (E)', esquerda: '!(A & B)', direita: '!A | !B' },
  { grupo: 'De Morgan', nome: 'De Morgan (OU)', esquerda: '!(A | B)', direita: '!A & !B' },
  { grupo: 'De Morgan', nome: 'De Morgan com três variáveis', esquerda: '!(A & B & C)', direita: '!A | !B | !C' },
];
