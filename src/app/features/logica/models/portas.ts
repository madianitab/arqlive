/**
 * Portas lógicas, expressões booleanas e circuitos (lógica pura, sem Angular).
 *
 * O "compilador" lê uma expressão booleana (`!A & B | C`, `A NAND B`…), monta o circuito
 * (entradas, portas e saída), calcula a tabela-verdade e faz o caminho inverso:
 * de uma tabela-verdade para uma expressão (soma de produtos).
 */

export type TipoPorta = 'AND' | 'OR' | 'NOT' | 'NAND' | 'NOR' | 'XOR' | 'XNOR';

export interface InfoPorta {
  tipo: TipoPorta;
  /** Nome em português. */
  nome: string;
  /** Símbolo usado nas aulas. */
  simbolo: string;
  /** Operador aceito na expressão. */
  operador: string;
  /** Quando a saída vale 1. */
  quando: string;
  /** Aceita mais de duas entradas? */
  nAria: boolean;
}

export const PORTAS: InfoPorta[] = [
  { tipo: 'AND', nome: 'E', simbolo: 'A · B', operador: '&', quando: 'todas as entradas são 1', nAria: true },
  { tipo: 'OR', nome: 'OU', simbolo: 'A + B', operador: '|', quando: 'pelo menos uma entrada é 1', nAria: true },
  { tipo: 'NOT', nome: 'NÃO', simbolo: 'Ā', operador: '!', quando: 'a entrada é 0', nAria: false },
  { tipo: 'NAND', nome: 'NÃO E', simbolo: 'A · B negado', operador: 'NAND', quando: 'pelo menos uma entrada é 0', nAria: true },
  { tipo: 'NOR', nome: 'NÃO OU', simbolo: 'A + B negado', operador: 'NOR', quando: 'todas as entradas são 0', nAria: true },
  { tipo: 'XOR', nome: 'OU exclusivo', simbolo: 'A ⊕ B', operador: '^', quando: 'as entradas são diferentes', nAria: true },
  { tipo: 'XNOR', nome: 'NÃO OU exclusivo', simbolo: 'A ʘ B', operador: 'XNOR', quando: 'as entradas são iguais', nAria: true },
];

export const infoPorta = (t: TipoPorta) => PORTAS.find(p => p.tipo === t)!;

export type Bit = 0 | 1;

/** Saída de uma porta para as entradas dadas (NAND/NOR/XNOR aceitam N entradas). */
export function calcularPorta(tipo: TipoPorta, e: Bit[]): Bit {
  const uns = e.filter(b => b === 1).length;
  switch (tipo) {
    case 'AND': return uns === e.length ? 1 : 0;
    case 'OR': return uns > 0 ? 1 : 0;
    case 'NOT': return e[0] === 1 ? 0 : 1;
    case 'NAND': return uns === e.length ? 0 : 1;
    case 'NOR': return uns > 0 ? 0 : 1;
    case 'XOR': return (uns % 2) as Bit;
    case 'XNOR': return (uns % 2 === 0 ? 1 : 0);
  }
}

/** Todas as combinações de n entradas, com A mudando mais devagar (como nas tabelas das aulas). */
export function combinacoes(n: number): Bit[][] {
  const linhas: Bit[][] = [];
  for (let i = 0; i < 2 ** n; i++) {
    linhas.push(Array.from({ length: n }, (_, k) => ((i >> (n - 1 - k)) & 1) as Bit));
  }
  return linhas;
}

/** Tabela-verdade de uma porta isolada. */
export function tabelaPorta(tipo: TipoPorta, n = tipo === 'NOT' ? 1 : 2): { entradas: Bit[]; saida: Bit }[] {
  return combinacoes(n).map(entradas => ({ entradas, saida: calcularPorta(tipo, entradas) }));
}

// ───────────────────────────── expressão → árvore ─────────────────────────────

export type No =
  | { k: 'var'; nome: string }
  | { k: 'const'; v: Bit }
  | { k: 'porta'; tipo: TipoPorta; filhos: No[] };

type Token = { t: 'id' | 'op' | 'num' | '(' | ')' | "'"; v: string; pos: number };

/** Operadores por extenso (em inglês, como nos nomes das portas); "E" e "OU" ficam livres para nomear variáveis. */
const PALAVRAS: Record<string, string> = {
  AND: '&', OR: '|', NOT: '!', NAND: 'NAND', NOR: 'NOR', XOR: '^', XNOR: 'XNOR',
};

export class ErroExpressao extends Error {
  constructor(mensagem: string, readonly posicao: number) { super(mensagem); }
}

function tokens(texto: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  while (i < texto.length) {
    const c = texto[i];
    if (/\s/.test(c)) { i++; continue; }
    if (c === '(' || c === ')') { out.push({ t: c, v: c, pos: i }); i++; continue; }
    if (c === "'" || c === '’') { out.push({ t: "'", v: "'", pos: i }); i++; continue; }
    if ('&*·.'.includes(c)) { out.push({ t: 'op', v: '&', pos: i }); i++; continue; }
    if ('|+'.includes(c)) { out.push({ t: 'op', v: '|', pos: i }); i++; continue; }
    if ('!~¬'.includes(c)) { out.push({ t: 'op', v: '!', pos: i }); i++; continue; }
    if (c === '^' || c === '⊕') { out.push({ t: 'op', v: '^', pos: i }); i++; continue; }
    if (c === 'ʘ' || c === '⊙') { out.push({ t: 'op', v: 'XNOR', pos: i }); i++; continue; }
    if (c === '0' || c === '1') { out.push({ t: 'num', v: c, pos: i }); i++; continue; }
    if (/[A-Za-zÀ-ÿ]/.test(c)) {
      let j = i;
      while (j < texto.length && /[A-Za-zÀ-ÿ0-9_]/.test(texto[j])) j++;
      const palavra = texto.slice(i, j);
      const chave = palavra.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
      if (PALAVRAS[chave]) out.push({ t: 'op', v: PALAVRAS[chave], pos: i });
      else out.push({ t: 'id', v: palavra, pos: i });
      i = j;
      continue;
    }
    throw new ErroExpressao(`Símbolo inesperado: "${c}"`, i);
  }
  return out;
}

/**
 * Gramática (da menor para a maior precedência):
 *   ou   := xor ( ('|' | 'NOR') xor )*
 *   xor  := e ( ('^' | 'XNOR') e )*
 *   e    := nao ( ('&' | 'NAND') nao )*
 *   nao  := '!' nao | átomo "'"*
 *   átomo:= variável | 0 | 1 | '(' ou ')'
 * AND, OR e XOR em sequência viram uma porta só com N entradas.
 */
export function lerExpressao(texto: string): No {
  const ts = tokens(texto);
  if (!ts.length) throw new ErroExpressao('Escreva uma expressão, por exemplo: A & B | !C', 0);
  let i = 0;
  const ver = () => ts[i];
  const fim = texto.length;

  const juntar = (tipo: TipoPorta, a: No, b: No): No =>
    ((tipo === 'AND' || tipo === 'OR' || tipo === 'XOR') && a.k === 'porta' && a.tipo === tipo)
      ? { k: 'porta', tipo, filhos: [...a.filhos, b] }
      : { k: 'porta', tipo, filhos: [a, b] };

  const nivel = (ops: Record<string, TipoPorta>, abaixo: () => No): No => {
    let esq = abaixo();
    while (ver() && ver().t === 'op' && ops[ver().v]) {
      const tipo = ops[ver().v];
      i++;
      if (!ver()) throw new ErroExpressao('Falta um operando depois do operador.', fim);
      esq = juntar(tipo, esq, abaixo());
    }
    return esq;
  };

  const atomo = (): No => {
    const t = ver();
    if (!t) throw new ErroExpressao('A expressão terminou antes da hora.', fim);
    if (t.t === 'id') { i++; return { k: 'var', nome: t.v }; }
    if (t.t === 'num') { i++; return { k: 'const', v: t.v === '1' ? 1 : 0 }; }
    if (t.t === '(') {
      i++;
      const dentro = ou();
      if (!ver() || ver().t !== ')') throw new ErroExpressao('Falta fechar o parêntese.', ver()?.pos ?? fim);
      i++;
      return dentro;
    }
    throw new ErroExpressao(`Era esperada uma variável, 0, 1 ou "(" mas veio "${t.v}".`, t.pos);
  };
  const nao = (): No => {
    if (ver() && ver().t === 'op' && ver().v === '!') {
      i++;
      return { k: 'porta', tipo: 'NOT', filhos: [nao()] };
    }
    let a = atomo();
    while (ver() && ver().t === "'") { i++; a = { k: 'porta', tipo: 'NOT', filhos: [a] }; }
    return a;
  };
  const e = (): No => nivel({ '&': 'AND', NAND: 'NAND' }, nao);
  const xor = (): No => nivel({ '^': 'XOR', XNOR: 'XNOR' }, e);
  const ou = (): No => nivel({ '|': 'OR', NOR: 'NOR' }, xor);

  const raiz = ou();
  if (ver()) throw new ErroExpressao(`Sobrou "${ver().v}" no fim da expressão.`, ver().pos);
  return raiz;
}

const PREC: Record<string, number> = { OR: 1, NOR: 1, XOR: 2, XNOR: 2, AND: 3, NAND: 3 };

/** Texto da expressão (com parênteses só onde precisa). */
export function paraTexto(no: No, pai: TipoPorta | null = null): string {
  if (no.k === 'var') return no.nome;
  if (no.k === 'const') return String(no.v);
  if (no.tipo === 'NOT') {
    const f = no.filhos[0];
    return '!' + (f.k === 'porta' && f.tipo !== 'NOT' ? '(' + paraTexto(f) + ')' : paraTexto(f));
  }
  const op = infoPorta(no.tipo).operador;
  const corpo = no.filhos.map(f => paraTexto(f, no.tipo)).join(` ${op} `);
  if (pai === null) return corpo;
  const mesmaAssociativa = pai === no.tipo && (pai === 'AND' || pai === 'OR' || pai === 'XOR');
  return PREC[no.tipo] < PREC[pai] || (PREC[no.tipo] === PREC[pai] && !mesmaAssociativa) ? `(${corpo})` : corpo;
}

// ───────────────────────────── árvore → circuito ─────────────────────────────

export interface NoCircuito {
  id: number;
  tipo: 'entrada' | 'constante' | TipoPorta;
  /** Nome da variável (entrada) ou valor (constante). */
  nome: string;
  /** Ids das entradas da porta. */
  de: number[];
  /** Camada: 0 = entradas; cada porta fica uma camada acima das suas entradas. */
  nivel: number;
}

export interface Circuito {
  nos: NoCircuito[];
  /** Variáveis, na ordem em que aparecem (A, B, C…). */
  variaveis: string[];
  saida: number;
}

/** Monta o circuito: variáveis iguais viram uma só entrada e partes iguais viram uma só porta. */
export function montarCircuito(raiz: No): Circuito {
  const nos: NoCircuito[] = [];
  const vistos = new Map<string, number>();
  const variaveis: string[] = [];
  const criar = (tipo: NoCircuito['tipo'], nome: string, de: number[]): number => {
    const chave = `${tipo}|${nome}|${de.join(',')}`;
    const ja = vistos.get(chave);
    if (ja !== undefined) return ja;
    const nivel = de.length ? Math.max(...de.map(d => nos[d].nivel)) + 1 : 0;
    nos.push({ id: nos.length, tipo, nome, de, nivel });
    vistos.set(chave, nos.length - 1);
    return nos.length - 1;
  };
  const visitar = (n: No): number => {
    if (n.k === 'var') {
      if (!variaveis.includes(n.nome)) variaveis.push(n.nome);
      return criar('entrada', n.nome, []);
    }
    if (n.k === 'const') return criar('constante', String(n.v), []);
    return criar(n.tipo, '', n.filhos.map(visitar));
  };
  const saida = visitar(raiz);
  variaveis.sort((a, b) => a.localeCompare(b));
  return { nos, variaveis, saida };
}

/** Valor de cada nó do circuito para os valores das variáveis. */
export function avaliarCircuito(c: Circuito, valores: Record<string, Bit>): Bit[] {
  const v: Bit[] = [];
  for (const n of c.nos) {
    if (n.tipo === 'entrada') v[n.id] = valores[n.nome] === 1 ? 1 : 0;
    else if (n.tipo === 'constante') v[n.id] = n.nome === '1' ? 1 : 0;
    else v[n.id] = calcularPorta(n.tipo, n.de.map(d => v[d]));
  }
  return v;
}

export interface LinhaTabela { entradas: Bit[]; saida: Bit }

/** Tabela-verdade completa do circuito (variáveis em ordem alfabética). */
export function tabelaVerdade(c: Circuito): LinhaTabela[] {
  return combinacoes(c.variaveis.length).map(entradas => {
    const valores: Record<string, Bit> = {};
    c.variaveis.forEach((nome, k) => (valores[nome] = entradas[k]));
    return { entradas, saida: avaliarCircuito(c, valores)[c.saida] };
  });
}

export interface Compilado {
  circuito: Circuito;
  tabela: LinhaTabela[];
  /** Expressão normalizada. */
  texto: string;
  portas: number;
  /** Número de camadas de portas entre as entradas e a saída. */
  atraso: number;
}

export type Resultado = ({ ok: true } & Compilado) | { ok: false; erro: string; posicao: number };

export const MAX_VARIAVEIS = 6;

/** Lê, valida e monta tudo de uma vez (usado pela tela). */
export function compilar(texto: string): Resultado {
  try {
    const arvore = lerExpressao(texto);
    const circuito = montarCircuito(arvore);
    if (circuito.variaveis.length > MAX_VARIAVEIS) {
      return { ok: false, erro: `Use no máximo ${MAX_VARIAVEIS} variáveis (a tabela-verdade teria ${2 ** circuito.variaveis.length} linhas).`, posicao: 0 };
    }
    const portas = circuito.nos.filter(n => n.tipo !== 'entrada' && n.tipo !== 'constante').length;
    return {
      ok: true, circuito, tabela: tabelaVerdade(circuito), texto: paraTexto(arvore), portas,
      atraso: circuito.nos[circuito.saida].nivel,
    };
  } catch (e) {
    if (e instanceof ErroExpressao) return { ok: false, erro: e.message, posicao: e.posicao };
    throw e;
  }
}

// ───────────────────────────── tabela-verdade → expressão ─────────────────────────────

/**
 * Soma de produtos: um termo E para cada linha com saída 1, ligados por OU.
 * Saída sempre 0 vira `A & B & 0` (para as variáveis continuarem existindo); sempre 1, `A | B | 1`.
 */
export function expressaoDeTabela(variaveis: string[], saidas: Bit[]): string {
  const linhas = combinacoes(variaveis.length);
  const termos = linhas
    .filter((_, i) => saidas[i] === 1)
    .map(l => l.map((b, k) => (b === 1 ? variaveis[k] : '!' + variaveis[k])).join(' & '));
  if (termos.length === 0) return [...variaveis, '0'].join(' & ');
  if (termos.length === linhas.length) return [...variaveis, '1'].join(' | ');
  return termos.map(t => (termos.length > 1 && t.includes('&') ? `(${t})` : t)).join(' | ');
}

/** Nomes A, B, C… para n variáveis. */
export const nomesVariaveis = (n: number) => 'ABCDE'.slice(0, n).split('');

// ───────────────────────────── desenho (posições) ─────────────────────────────

export interface PosNo { id: number; x: number; y: number; w: number; h: number; entradasY: number[]; saidaX: number }

export const GEO = { passoX: 130, margemX: 28, folga: 18, wPorta: 56, bolha: 10, hMin: 48, passoPino: 16, margemY: 16 };

/** Altura da porta conforme o número de entradas. */
export const alturaPorta = (n: number) => Math.max(GEO.hMin, GEO.passoPino * (n + 1));

/** Posição de cada nó: uma coluna por camada; na mesma coluna as portas não se sobrepõem. */
export function layoutCircuito(c: Circuito): { pos: PosNo[]; largura: number; altura: number } {
  const colunas = new Map<number, NoCircuito[]>();
  c.nos.forEach(n => colunas.set(n.nivel, [...(colunas.get(n.nivel) ?? []), n]));
  const alvo: number[] = [];
  const pos: PosNo[] = [];
  const maxNivel = Math.max(...c.nos.map(n => n.nivel));
  const tam = (n: NoCircuito) => n.tipo === 'entrada' || n.tipo === 'constante' ? 28 : alturaPorta(n.tipo === 'NOT' ? 1 : n.de.length);

  for (let nivel = 0; nivel <= maxNivel; nivel++) {
    const col = (colunas.get(nivel) ?? []).slice();
    if (nivel === 0) col.sort((a, b) => a.nome.localeCompare(b.nome));
    else col.sort((a, b) => (alvo[a.id] ?? 0) - (alvo[b.id] ?? 0));
    let topo = GEO.margemY;
    for (const n of col) {
      const h = tam(n);
      const desejado = nivel === 0 ? topo : (alvo[n.id] ?? 0) - h / 2;
      const y = Math.max(topo, desejado);
      alvo[n.id] = y + h / 2;
      const ehPorta = n.tipo !== 'entrada' && n.tipo !== 'constante';
      const invertida = n.tipo === 'NAND' || n.tipo === 'NOR' || n.tipo === 'XNOR' || n.tipo === 'NOT';
      const nIn = ehPorta ? (n.tipo === 'NOT' ? 1 : n.de.length) : 0;
      const w = ehPorta ? GEO.wPorta + (invertida && n.tipo !== 'NOT' ? GEO.bolha : n.tipo === 'NOT' ? GEO.bolha - 12 : 0) : 28;
      const x = GEO.margemX + nivel * GEO.passoX;
      pos[n.id] = {
        id: n.id, x, y, w, h,
        entradasY: Array.from({ length: nIn }, (_, k) => y + (h * (k + 1)) / (nIn + 1)),
        saidaX: x + w,
      };
      topo = y + h + GEO.folga;
    }
    // o centro das portas da próxima camada segue a média das entradas
    for (const n of c.nos.filter(m => m.nivel === nivel + 1)) {
      const ys = n.de.map(d => alvo[d]).filter(v => v !== undefined);
      alvo[n.id] = ys.length ? ys.reduce((a, b) => a + b, 0) / ys.length : 0;
    }
  }
  const altura = Math.max(...pos.map(p => p.y + p.h)) + GEO.margemY;
  return { pos, largura: GEO.margemX * 2 + maxNivel * GEO.passoX + GEO.wPorta + GEO.bolha + 40, altura };
}

/** Caminho (path SVG) do corpo da porta, com origem no canto superior esquerdo. */
export function caminhoPorta(tipo: TipoPorta, h: number): string {
  const w = GEO.wPorta;
  const r = h / 2;
  switch (tipo) {
    case 'AND': case 'NAND':
      return `M0 0 H${w - r} A${r} ${r} 0 0 1 ${w - r} ${h} H0 Z`;
    case 'OR': case 'NOR':
      return `M0 0 Q${w * 0.55} 0 ${w} ${r} Q${w * 0.55} ${h} 0 ${h} Q${w * 0.22} ${r} 0 0 Z`;
    case 'XOR': case 'XNOR':
      return `M0 0 Q${w * 0.55} 0 ${w} ${r} Q${w * 0.55} ${h} 0 ${h} Q${w * 0.22} ${r} 0 0 Z M-8 0 Q${w * 0.22 - 8} ${r} -8 ${h}`;
    case 'NOT':
      return `M0 0 L${w - 12} ${r} L0 ${h} Z`;
  }
}

/** Tipos de portas que o circuito da expressão usa (nenhum, se for só uma variável). */
export function tiposDePortas(expr: string): Set<TipoPorta> | null {
  const r = compilar(expr);
  if (!r.ok) return null;
  const tipos = new Set<TipoPorta>();
  r.circuito.nos.forEach(n => { if (n.tipo !== 'entrada' && n.tipo !== 'constante') tipos.add(n.tipo); });
  return tipos;
}

/** Valor da expressão para os valores dados (variáveis que faltam valem 0). `null` se a expressão tem erro. */
export function valorDe(expr: string, valores: Record<string, Bit>): Bit | null {
  const r = compilar(expr);
  return r.ok ? avaliarCircuito(r.circuito, valores)[r.circuito.saida] : null;
}
