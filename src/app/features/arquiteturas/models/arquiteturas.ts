/**
 * Arquiteturas de processador pelo lugar dos operandos (pilha, acumulador, memória–memória, registrador–memória
 * e registrador–registrador) e o desempenho RISC × CISC: T = N × CPI × t.
 */

export type Arquitetura = 'pilha' | 'acumulador' | 'memoria-memoria' | 'registrador-memoria' | 'registrador-registrador';

export const ARQUITETURAS: { id: Arquitetura; nome: string }[] = [
  { id: 'pilha', nome: 'Pilha' },
  { id: 'acumulador', nome: 'Acumulador' },
  { id: 'memoria-memoria', nome: 'Memória–Memória' },
  { id: 'registrador-memoria', nome: 'Registrador–Memória' },
  { id: 'registrador-registrador', nome: 'Registrador–Registrador' },
];

export class ErroExpressao extends Error {}

type Op = '+' | '-' | '*';
export type No = { tipo: 'var'; nome: string } | { tipo: 'op'; op: Op; esq: No; dir: No };
export interface Atribuicao { destino: string; arvore: No }

const NOME_OP: Record<Op, string> = { '+': 'ADD', '-': 'SUB', '*': 'MUL' };

// ───────────── leitura da expressão ─────────────

/** Lê `C = A + B`, `D = (A + B) * C`: variáveis, + − *, parênteses; * antes de + e −. */
export function lerAtribuicao(texto: string): Atribuicao {
  const t = texto.trim();
  if (!t) throw new ErroExpressao('Digite uma atribuição, como C = A + B.');
  if (t.length > 60) throw new ErroExpressao('A expressão é longa demais (máximo de 60 caracteres).');
  const partes = t.split('=');
  if (partes.length !== 2) throw new ErroExpressao('Use uma atribuição com um único "=", como C = A + B.');
  const destino = (partes[0] ?? '').trim();
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(destino)) throw new ErroExpressao('O destino deve ser um nome de variável.');
  const fichas = (partes[1] ?? '').match(/[A-Za-z_][A-Za-z0-9_]*|\d+|[()+\-*]|\S/g) ?? [];
  let i = 0;
  const espiar = () => fichas[i];
  const consumir = () => fichas[i++];

  const fator = (): No => {
    const f = consumir();
    if (f === undefined) throw new ErroExpressao('A expressão termina cedo demais.');
    if (f === '(') {
      const n = soma();
      if (consumir() !== ')') throw new ErroExpressao('Falta fechar um parêntese.');
      return n;
    }
    if (/^[A-Za-z_]/.test(f)) return { tipo: 'var', nome: f };
    if (/^\d/.test(f)) throw new ErroExpressao('Use só variáveis (números não são aceitos).');
    throw new ErroExpressao(`Símbolo inesperado: ${f}`);
  };
  const produto = (): No => {
    let n = fator();
    while (espiar() === '*') { consumir(); n = { tipo: 'op', op: '*', esq: n, dir: fator() }; }
    return n;
  };
  const soma = (): No => {
    let n = produto();
    while (espiar() === '+' || espiar() === '-') { const op = consumir() as Op; n = { tipo: 'op', op, esq: n, dir: produto() }; }
    return n;
  };
  const arvore = soma();
  if (i < fichas.length) throw new ErroExpressao(`Símbolo inesperado: ${fichas[i]}`);
  if (contarOperacoes(arvore) > 7) throw new ErroExpressao('Use no máximo 7 operações.');
  return { destino, arvore };
}

export function contarOperacoes(n: No): number {
  return n.tipo === 'var' ? 0 : 1 + contarOperacoes(n.esq) + contarOperacoes(n.dir);
}

// ───────────── tradução ─────────────

export interface InstrucaoGerada {
  texto: string;
  /** Acessos à memória da instrução (leituras e escritas). */
  acessos: number;
}

export interface Programa {
  arquitetura: Arquitetura;
  instrucoes: InstrucaoGerada[];
  total: number;
  acessosMemoria: number;
}

export function traduzir(a: Atribuicao, arq: Arquitetura): Programa {
  const ins: InstrucaoGerada[] = [];
  const emitir = (texto: string, acessos: number) => ins.push({ texto, acessos });
  let temp = 0;
  const novoTemp = () => `T${++temp}`;
  let reg = 0;
  const novoReg = () => `R${++reg}`;

  switch (arq) {
    case 'pilha': {
      const gerar = (n: No): void => {
        if (n.tipo === 'var') { emitir(`PUSH ${n.nome}`, 1); return; }
        gerar(n.esq); gerar(n.dir); emitir(NOME_OP[n.op], 0);
      };
      gerar(a.arvore); emitir(`POP ${a.destino}`, 1);
      break;
    }
    case 'acumulador': {
      const gerar = (n: No): void => {
        if (n.tipo === 'var') { emitir(`LOAD ${n.nome}`, 1); return; }
        if (n.dir.tipo === 'var') { gerar(n.esq); emitir(`${NOME_OP[n.op]} ${n.dir.nome}`, 1); return; }
        if (n.esq.tipo === 'var' && n.op !== '-') { gerar(n.dir); emitir(`${NOME_OP[n.op]} ${n.esq.nome}`, 1); return; }
        const t = novoTemp();
        gerar(n.dir); emitir(`STORE ${t}`, 1);
        gerar(n.esq); emitir(`${NOME_OP[n.op]} ${t}`, 1);
      };
      gerar(a.arvore); emitir(`STORE ${a.destino}`, 1);
      break;
    }
    case 'memoria-memoria': {
      const referencia = (n: No): string => {
        if (n.tipo === 'var') return n.nome;
        const t = novoTemp();
        operar(n, t);
        return t;
      };
      const operar = (n: No & { tipo: 'op' }, alvo: string): void => {
        const x = referencia(n.esq);
        const y = referencia(n.dir);
        emitir(`${NOME_OP[n.op]} ${alvo}, ${x}, ${y}`, 3);
      };
      if (a.arvore.tipo === 'var') emitir(`MOVE ${a.destino}, ${a.arvore.nome}`, 2);
      else operar(a.arvore, a.destino);
      break;
    }
    case 'registrador-memoria': {
      const gerar = (n: No): string => {
        if (n.tipo === 'var') { const r = novoReg(); emitir(`LOAD ${r},${n.nome}`, 1); return r; }
        const rl = gerar(n.esq);
        if (n.dir.tipo === 'var') { emitir(`${NOME_OP[n.op]} ${rl},${n.dir.nome}`, 1); return rl; }
        const rr = gerar(n.dir);
        emitir(`${NOME_OP[n.op]} ${rl},${rr}`, 0);
        reg--;
        return rl;
      };
      const r = gerar(a.arvore);
      emitir(`STORE ${a.destino},${r}`, 1);
      break;
    }
    case 'registrador-registrador': {
      const gerar = (n: No): string => {
        if (n.tipo === 'var') { const r = novoReg(); emitir(`LOAD ${r},${n.nome}`, 1); return r; }
        const rl = gerar(n.esq);
        const rr = gerar(n.dir);
        const rd = novoReg();
        emitir(`${NOME_OP[n.op]} ${rd},${rl},${rr}`, 0);
        return rd;
      };
      const r = gerar(a.arvore);
      emitir(`STORE ${a.destino},${r}`, 1);
      break;
    }
  }
  return { arquitetura: arq, instrucoes: ins, total: ins.length, acessosMemoria: ins.reduce((s, i) => s + i.acessos, 0) };
}

export function traduzirTodas(a: Atribuicao): Programa[] {
  return ARQUITETURAS.map(x => traduzir(a, x.id));
}

// ───────────── desempenho ─────────────

export interface Maquina {
  nome: string;
  instrucoes: number;
  cpi: number;
  /** Frequência em MHz. */
  clockMHz: number;
}

/** T = N × CPI × (1 / f). Tempo em microssegundos (µs) quando o clock está em MHz. */
export function tempoExecucaoUs(m: Maquina): number {
  return (m.instrucoes * m.cpi) / m.clockMHz;
}

export function validarMaquina(m: Maquina): string {
  if (!Number.isInteger(m.instrucoes) || m.instrucoes < 1 || m.instrucoes > 1e9) return `${m.nome}: use de 1 a 1.000.000.000 instruções.`;
  if (!(m.cpi > 0) || m.cpi > 100) return `${m.nome}: o CPI vai de 0,1 a 100.`;
  if (!(m.clockMHz > 0) || m.clockMHz > 10000) return `${m.nome}: o clock vai de 1 a 10000 MHz.`;
  return '';
}
