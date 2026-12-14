/**
 * Circuitos sequenciais síncronos: flip-flop D, lâmpada (Q' → D), contador, registrador com load,
 * semáforo, fechadura e contador de estacionamento. Lógica pura (sem Angular).
 *
 * Cada máquina é uma máquina de estados: o estado só muda no pulso do clock, e o novo estado
 * depende do estado atual e da entrada escolhida. Os estados são guardados em flip-flops D;
 * `equacoesD` deduz a expressão da entrada D de cada flip-flop a partir da tabela de transição.
 */
import { Bit, combinacoes } from './portas';
import { minimizar } from './simplificar';

export type IdMaquina = 'ffd' | 'lampada' | 'contador' | 'registrador' | 'semaforo' | 'fechadura' | 'estacionamento';

export interface SaidaMaquina { nome: string; valor: Bit; cor?: 'verde' | 'amarelo' | 'vermelho' }
export interface EntradaMaquina { nome: string; opcoes: string[] }

export interface Maquina {
  id: IdMaquina;
  nome: string;
  descricao: string;
  /** Nome de cada estado; o índice é o código guardado nos flip-flops. */
  estados: string[];
  inicial: number;
  entrada?: EntradaMaquina;
  /** Próximo estado (índice) para o estado atual e a entrada escolhida (índice de `opcoes`; 0 se não há entrada). */
  proximo: (estado: number, entrada: number) => number;
  saidas: (estado: number) => SaidaMaquina[];
}

const bits = (x: number, n: number) => x.toString(2).padStart(n, '0');
const lampadas = (x: number, n: number, nome = 'Q'): SaidaMaquina[] =>
  Array.from({ length: n }, (_, i) => ({ nome: `${nome}${n - 1 - i}`, valor: ((x >> (n - 1 - i)) & 1) as Bit }));

const ffd: Maquina = {
  id: 'ffd', nome: 'Flip-flop D',
  descricao: 'Guarda 1 bit: no pulso do clock, Q copia o valor de D.',
  estados: ['Q=0', 'Q=1'], inicial: 0,
  entrada: { nome: 'D', opcoes: ['0', '1'] },
  proximo: (_, d) => d,
  saidas: s => [{ nome: 'Q', valor: s as Bit }, { nome: "Q'", valor: (1 - s) as Bit }],
};

const lampada: Maquina = {
  id: 'lampada', nome: "Lâmpada (Q' ligado em D)",
  descricao: 'O Q barrado volta para o D: a cada pulso a lâmpada troca de estado (divide o clock por 2).',
  estados: ['Apagada', 'Acesa'], inicial: 0,
  proximo: s => 1 - s,
  saidas: s => [{ nome: 'Lâmpada', valor: s as Bit, cor: 'amarelo' }],
};

const contador: Maquina = {
  id: 'contador', nome: 'Contador de 2 bits',
  descricao: 'Conta 0, 1, 2, 3 e volta a 0 quando o clock pulsa com EN = 1.',
  estados: ['00', '01', '10', '11'], inicial: 0,
  entrada: { nome: 'EN', opcoes: ['0', '1'] },
  proximo: (s, en) => (en === 1 ? (s + 1) % 4 : s),
  saidas: s => lampadas(s, 2),
};

const registrador: Maquina = {
  id: 'registrador', nome: 'Registrador de 4 bits (com load)',
  descricao: 'Com LOAD = 1 o pulso carrega D3 D2 D1 D0; com LOAD = 0 ele mantém o valor.',
  estados: Array.from({ length: 16 }, (_, i) => bits(i, 4)), inicial: 0,
  entrada: { nome: 'LOAD e D', opcoes: ['manter', ...Array.from({ length: 16 }, (_, i) => `carregar ${bits(i, 4)}`)] },
  proximo: (s, e) => (e === 0 ? s : e - 1),
  saidas: s => lampadas(s, 4),
};

const semaforo: Maquina = {
  id: 'semaforo', nome: 'Semáforo',
  descricao: 'Três estados em sequência: verde, amarelo, vermelho. Cada pulso avança um estado.',
  estados: ['Verde', 'Amarelo', 'Vermelho'], inicial: 0,
  proximo: s => (s + 1) % 3,
  saidas: s => [
    { nome: 'Vermelho', valor: (s === 2 ? 1 : 0) as Bit, cor: 'vermelho' },
    { nome: 'Amarelo', valor: (s === 1 ? 1 : 0) as Bit, cor: 'amarelo' },
    { nome: 'Verde', valor: (s === 0 ? 1 : 0) as Bit, cor: 'verde' },
  ],
};

const fechadura: Maquina = {
  id: 'fechadura', nome: 'Fechadura 1 → 3 → 2',
  descricao: 'Abre só se as teclas forem apertadas na ordem 1, 3, 2. Qualquer erro volta ao início.',
  estados: ['Início', 'Viu 1', 'Viu 1 3', 'Aberta'], inicial: 0,
  entrada: { nome: 'Tecla', opcoes: ['1', '2', '3'] },
  proximo: (s, t) => {
    const tecla = t + 1;
    if (s === 0) return tecla === 1 ? 1 : 0;
    if (s === 1) return tecla === 3 ? 2 : tecla === 1 ? 1 : 0;
    if (s === 2) return tecla === 2 ? 3 : tecla === 1 ? 1 : 0;
    return tecla === 1 ? 1 : 0;
  },
  saidas: s => [{ nome: 'Trava aberta', valor: (s === 3 ? 1 : 0) as Bit, cor: 'verde' }],
};

const VAGAS = 4;
const estacionamento: Maquina = {
  id: 'estacionamento', nome: 'Contador de estacionamento',
  descricao: `Conta os carros (0 a ${VAGAS}): sensor de entrada soma, sensor de saída subtrai. Não passa dos limites.`,
  estados: Array.from({ length: VAGAS + 1 }, (_, i) => `${i} carro${i === 1 ? '' : 's'}`), inicial: 0,
  entrada: { nome: 'Sensor', opcoes: ['nada', 'entrou um carro', 'saiu um carro'] },
  proximo: (s, e) => (e === 1 ? Math.min(VAGAS, s + 1) : e === 2 ? Math.max(0, s - 1) : s),
  saidas: s => [
    { nome: 'Vazio', valor: (s === 0 ? 1 : 0) as Bit, cor: 'verde' },
    { nome: 'Lotado', valor: (s === VAGAS ? 1 : 0) as Bit, cor: 'vermelho' },
  ],
};

export const MAQUINAS: Maquina[] = [ffd, lampada, contador, registrador, semaforo, fechadura, estacionamento];
export const maquinaDe = (id: IdMaquina): Maquina => MAQUINAS.find(m => m.id === id)!;

/** Número de flip-flops para guardar o estado. */
export const bitsDoEstado = (m: Maquina): number => Math.max(1, Math.ceil(Math.log2(m.estados.length)));

/** Texto do estado em binário (o que está guardado nos flip-flops). */
export const codigoDoEstado = (m: Maquina, estado: number): string => bits(estado, bitsDoEstado(m));

export interface Transicao { de: number; entrada: number; para: number }

/** Todas as transições (estado × entrada). */
export function transicoes(m: Maquina): Transicao[] {
  const n = m.entrada ? m.entrada.opcoes.length : 1;
  const out: Transicao[] = [];
  for (let e = 0; e < m.estados.length; e++) for (let i = 0; i < n; i++) out.push({ de: e, entrada: i, para: m.proximo(e, i) });
  return out;
}

/** Aresta do diagrama de estados: várias entradas que levam do mesmo estado ao mesmo estado ficam juntas. */
export interface Aresta { de: number; para: number; rotulo: string }

export function arestas(m: Maquina): Aresta[] {
  const mapa = new Map<string, { de: number; para: number; entradas: number[] }>();
  for (const t of transicoes(m)) {
    const chave = `${t.de}>${t.para}`;
    const a = mapa.get(chave) ?? { de: t.de, para: t.para, entradas: [] };
    a.entradas.push(t.entrada);
    mapa.set(chave, a);
  }
  const n = m.entrada ? m.entrada.opcoes.length : 0;
  return [...mapa.values()].map(a => ({
    de: a.de, para: a.para,
    rotulo: !m.entrada ? '' : a.entradas.length === n ? 'qualquer' : a.entradas.map(i => m.entrada!.opcoes[i]).join(', '),
  }));
}

/** Variáveis da tabela de transição: os bits do estado (Q…) e os bits da entrada. */
export function variaveisDaTabela(m: Maquina): string[] {
  const k = bitsDoEstado(m);
  const q = Array.from({ length: k }, (_, i) => `Q${k - 1 - i}`);
  if (!m.entrada) return q;
  const ni = Math.max(1, Math.ceil(Math.log2(m.entrada.opcoes.length)));
  const nome = m.entrada.nome.replace(/[^A-Za-z]/g, '') || 'X';
  return [...q, ...(m.entrada.opcoes.length === 2 ? [nome] : Array.from({ length: ni }, (_, i) => `${nome}${ni - 1 - i}`))];
}

/**
 * Equação da entrada D de cada flip-flop (D = próximo valor do bit), pela minimização da tabela de transição.
 * Combinações que não existem (estado ou entrada sem uso) são tratadas como 0. Máquinas com muitos estados
 * (mais de 8) ou muitas entradas não geram equações.
 */
export function equacoesD(m: Maquina): { nome: string; expr: string }[] | null {
  const k = bitsDoEstado(m);
  const vars = variaveisDaTabela(m);
  if (m.estados.length > 8 || vars.length > 5) return null;
  const ni = vars.length - k;
  const linhas = combinacoes(vars.length);
  return Array.from({ length: k }, (_, j) => {
    const bit = k - 1 - j;
    const saidas = linhas.map(l => {
      const estado = l.slice(0, k).reduce<number>((t, b) => t * 2 + b, 0);
      const entrada = ni ? l.slice(k).reduce<number>((t, b) => t * 2 + b, 0) : 0;
      if (estado >= m.estados.length || (m.entrada && entrada >= m.entrada.opcoes.length)) return 0 as Bit;
      return ((m.proximo(estado, entrada) >> bit) & 1) as Bit;
    });
    return { nome: `D${bit}`, expr: minimizar(vars, saidas) };
  });
}

export interface Passo { pulso: number; entrada: string; de: string; para: string }

/** Executa um pulso de clock. */
export function pulsar(m: Maquina, estado: number, entrada: number): number {
  return m.proximo(estado, m.entrada ? entrada : 0);
}
