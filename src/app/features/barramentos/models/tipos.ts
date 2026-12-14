/**
 * Tipos de barramento: arbitração (centralizada e distribuída), dedicado × multiplexado,
 * transferência em bloco e temporização síncrona × assíncrona.
 */

// ───────────── arbitração ─────────────

export interface DispositivoBarramento {
  nome: string;
  /** Pediu o barramento. */
  requisita: boolean;
  /** Prioridade da linha própria (1 = mais alta), usada na arbitração distribuída. */
  prioridade: number;
}

export type MetodoArbitragem = 'centralizada' | 'distribuida';

export interface ResultadoArbitragem {
  metodo: MetodoArbitragem;
  /** Nomes na ordem em que ganham o barramento (só quem requisitou). */
  ordem: string[];
  /** Quem ganha agora. */
  mestre: string | null;
  /** Linhas de requisição necessárias. */
  linhasRequisicao: number;
}

export const DISPOSITIVOS_PADRAO: DispositivoBarramento[] = [
  { nome: 'D0', requisita: false, prioridade: 3 },
  { nome: 'D1', requisita: true, prioridade: 1 },
  { nome: 'D2', requisita: false, prioridade: 4 },
  { nome: 'D3', requisita: true, prioridade: 2 },
  { nome: 'D4', requisita: true, prioridade: 5 },
];

export function validarPrioridades(ds: DispositivoBarramento[]): string {
  const p = ds.map(d => d.prioridade);
  if (p.some(x => !Number.isInteger(x) || x < 1 || x > ds.length)) return `As prioridades vão de 1 a ${ds.length}.`;
  if (new Set(p).size !== p.length) return 'Duas linhas não podem ter a mesma prioridade.';
  return '';
}

/**
 * Centralizada: um árbitro envia a concessão em cadeia e a prioridade é a distância física ao árbitro
 * (o primeiro da cadeia vence). Distribuída: cada dispositivo tem uma linha de requisição própria com um nível
 * de prioridade, sem árbitro, o que limita o número de dispositivos.
 */
export function arbitrar(ds: DispositivoBarramento[], metodo: MetodoArbitragem): ResultadoArbitragem {
  const pedem = ds.filter(d => d.requisita);
  const ordenados = metodo === 'centralizada' ? pedem : [...pedem].sort((a, b) => a.prioridade - b.prioridade);
  const ordem = ordenados.map(d => d.nome);
  return { metodo, ordem, mestre: ordem[0] ?? null, linhasRequisicao: metodo === 'centralizada' ? 1 : ds.length };
}

// ───────────── multiplexado × dedicado, transferência em bloco ─────────────

export interface ParametrosTransferencia {
  palavras: number;
  /** Ciclos de espera do escravo até o primeiro dado. */
  esperas: number;
  linhasEndereco: number;
  linhasDados: number;
}

export interface TempoBarramento {
  nome: 'Dedicado' | 'Multiplexado';
  linhas: number;
  /** Ciclos de uma palavra sozinha. */
  porPalavra: number;
  /** Ciclos para n palavras, uma transferência completa por palavra. */
  palavraAPalavra: number;
  /** Ciclos para n palavras em bloco: a primeira paga tudo; depois, uma palavra por ciclo. */
  emBloco: number;
}

export function validarTransferencia(p: ParametrosTransferencia): string {
  if (!Number.isInteger(p.palavras) || p.palavras < 1 || p.palavras > 1024) return 'Use de 1 a 1024 palavras.';
  if (!Number.isInteger(p.esperas) || p.esperas < 0 || p.esperas > 20) return 'Os ciclos de espera vão de 0 a 20.';
  if (!Number.isInteger(p.linhasEndereco) || p.linhasEndereco < 1 || p.linhasEndereco > 64) return 'As linhas de endereço vão de 1 a 64.';
  if (!Number.isInteger(p.linhasDados) || p.linhasDados < 1 || p.linhasDados > 64) return 'As linhas de dados vão de 1 a 64.';
  return '';
}

/**
 * Dedicado: endereço e dado em linhas separadas (1 ciclo de base + esperas). Multiplexado: a mesma via leva o
 * endereço e depois o dado (2 ciclos de base + esperas), com menos linhas.
 */
export function compararBarramentos(p: ParametrosTransferencia): TempoBarramento[] {
  const mk = (nome: TempoBarramento['nome'], base: number, linhas: number): TempoBarramento => {
    const porPalavra = base + p.esperas;
    return { nome, linhas, porPalavra, palavraAPalavra: p.palavras * porPalavra, emBloco: porPalavra + (p.palavras - 1) };
  };
  return [
    mk('Dedicado', 1, p.linhasEndereco + p.linhasDados),
    mk('Multiplexado', 2, Math.max(p.linhasEndereco, p.linhasDados)),
  ];
}

// ───────────── síncrono × assíncrono ─────────────

export interface Escravo { nome: string; /** Tempo que o escravo leva para responder (ns). */ tempo: number }

export interface TemposEscravo {
  nome: string;
  tempo: number;
  ciclosSincronos: number;
  sincrono: number;
  assincrono: number;
  melhor: 'síncrono' | 'assíncrono' | 'empate';
}

export const ESCRAVOS_PADRAO: Escravo[] = [
  { nome: 'Rápido', tempo: 10 },
  { nome: 'Médio', tempo: 25 },
  { nome: 'Lento', tempo: 60 },
];

export function validarTemporizacao(cicloNs: number, handshakeNs: number, escravos: Escravo[]): string {
  if (!(cicloNs > 0) || cicloNs > 1000) return 'O ciclo do barramento vai de 1 a 1000 ns.';
  if (!(handshakeNs >= 0) || handshakeNs > 1000) return 'O handshake vai de 0 a 1000 ns.';
  if (escravos.some(e => !(e.tempo > 0) || e.tempo > 10000)) return 'O tempo de cada escravo vai de 1 a 10000 ns.';
  return '';
}

/** Síncrono: número inteiro de ciclos do clock. Assíncrono: o tempo do escravo mais o handshake (pedido e confirmação). */
export function compararTemporizacao(cicloNs: number, handshakeNs: number, escravos: Escravo[]): TemposEscravo[] {
  return escravos.map(e => {
    const ciclosSincronos = Math.ceil(e.tempo / cicloNs);
    const sincrono = ciclosSincronos * cicloNs;
    const assincrono = e.tempo + handshakeNs;
    return { nome: e.nome, tempo: e.tempo, ciclosSincronos, sincrono, assincrono, melhor: sincrono === assincrono ? 'empate' : sincrono < assincrono ? 'síncrono' : 'assíncrono' };
  });
}
