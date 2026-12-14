/**
 * Memória cache: mapeamento direto, associativo por conjunto e totalmente associativo,
 * com substituição FIFO ou LRU e classificação das falhas (compulsória, capacidade, conflito).
 * Lógica pura (sem Angular).
 */

export type Politica = 'LRU' | 'FIFO';
export type TipoFalha = 'compulsória' | 'capacidade' | 'conflito';

export interface ConfigCache {
  /** Bits do endereço (ex.: 8 → endereços de 0 a 255). */
  enderecoBits: number;
  /** Total de linhas da cache. */
  linhas: number;
  /** Bytes por bloco (linha). */
  blocoBytes: number;
  /** Linhas por conjunto: 1 = direto; igual a `linhas` = totalmente associativo. */
  vias: number;
  politica: Politica;
}

export const CONFIG_PADRAO: ConfigCache = { enderecoBits: 8, linhas: 8, blocoBytes: 4, vias: 1, politica: 'LRU' };

const ehPotenciaDeDois = (n: number) => Number.isInteger(n) && n > 0 && (n & (n - 1)) === 0;
const log2 = (n: number) => Math.round(Math.log2(n));

/** Mensagem de erro se a configuração não faz sentido; `null` se está certa. */
export function validarConfig(c: ConfigCache): string | null {
  if (!ehPotenciaDeDois(c.linhas)) return 'O número de linhas precisa ser potência de 2.';
  if (!ehPotenciaDeDois(c.blocoBytes)) return 'O tamanho do bloco precisa ser potência de 2.';
  if (!ehPotenciaDeDois(c.vias) || c.vias > c.linhas) return 'As vias precisam ser potência de 2 e não passar do número de linhas.';
  if (c.enderecoBits < log2(c.blocoBytes) + log2(c.linhas / c.vias)) return 'O endereço é curto demais para esta cache.';
  return null;
}

export const nomeMapeamento = (c: ConfigCache): string =>
  c.vias === 1 ? 'Mapeamento direto' : c.vias === c.linhas ? 'Totalmente associativa' : `Associativa por conjunto (${c.vias} vias)`;

export interface CamposEndereco {
  offsetBits: number; indiceBits: number; tagBits: number;
  offset: number; indice: number; tag: number;
  /** Número do bloco na memória principal (endereço sem o offset). */
  bloco: number;
}

/** Divide o endereço em tag | índice | offset. */
export function dividirEndereco(endereco: number, c: ConfigCache): CamposEndereco {
  const offsetBits = log2(c.blocoBytes);
  const conjuntos = c.linhas / c.vias;
  const indiceBits = log2(conjuntos);
  const bloco = Math.floor(endereco / c.blocoBytes);
  return {
    offsetBits, indiceBits, tagBits: c.enderecoBits - offsetBits - indiceBits,
    offset: endereco % c.blocoBytes, indice: bloco % conjuntos, tag: Math.floor(bloco / conjuntos), bloco,
  };
}

export interface Linha { valida: boolean; tag: number; bloco: number }

export interface Passo {
  endereco: number;
  campos: CamposEndereco;
  acerto: boolean;
  falha: TipoFalha | null;
  /** Conjunto e via que ficaram com o bloco. */
  conjunto: number;
  via: number;
  /** Bloco que saiu da cache (só quando havia um e ele foi trocado). */
  substituido: number | null;
  /** Estado da cache depois do acesso: [conjunto][via]. */
  cache: Linha[][];
}

/** Executa a sequência de endereços e devolve o estado da cache depois de cada acesso. */
export function simular(c: ConfigCache, sequencia: number[]): Passo[] {
  const conjuntos = c.linhas / c.vias;
  const cache: (Linha & { entrou: number; usou: number })[][] = Array.from({ length: conjuntos }, () =>
    Array.from({ length: c.vias }, () => ({ valida: false, tag: 0, bloco: -1, entrou: 0, usou: 0 })));
  // cache totalmente associativa (LRU) de mesma capacidade, só para separar falhas de capacidade e de conflito
  const sombra: number[] = [];
  const vistos = new Set<number>();
  const passos: Passo[] = [];
  let tempo = 0;

  for (const endereco of sequencia) {
    tempo++;
    const campos = dividirEndereco(endereco, c);
    const conj = cache[campos.indice];
    let via = conj.findIndex(l => l.valida && l.tag === campos.tag);
    const acerto = via >= 0;
    let falha: TipoFalha | null = null;
    let substituido: number | null = null;

    if (acerto) {
      conj[via].usou = tempo;
    } else {
      const noSombra = sombra.includes(campos.bloco);
      falha = !vistos.has(campos.bloco) ? 'compulsória' : noSombra ? 'conflito' : 'capacidade';
      via = conj.findIndex(l => !l.valida);
      if (via < 0) {
        const chave = c.politica === 'LRU' ? 'usou' : 'entrou';
        via = conj.reduce((m, l, i) => (l[chave] < conj[m][chave] ? i : m), 0);
        substituido = conj[via].bloco;
      }
      conj[via] = { valida: true, tag: campos.tag, bloco: campos.bloco, entrou: tempo, usou: tempo };
    }

    vistos.add(campos.bloco);
    const k = sombra.indexOf(campos.bloco);
    if (k >= 0) sombra.splice(k, 1);
    sombra.push(campos.bloco);
    if (sombra.length > c.linhas) sombra.shift();

    passos.push({
      endereco, campos, acerto, falha, conjunto: campos.indice, via, substituido,
      cache: cache.map(cj => cj.map(l => ({ valida: l.valida, tag: l.tag, bloco: l.bloco }))),
    });
  }
  return passos;
}

export interface Estatisticas { acessos: number; acertos: number; falhas: number; taxaAcerto: number; porTipo: Record<TipoFalha, number> }

export function estatisticas(passos: Passo[]): Estatisticas {
  const porTipo: Record<TipoFalha, number> = { 'compulsória': 0, capacidade: 0, conflito: 0 };
  let acertos = 0;
  for (const p of passos) { if (p.acerto) acertos++; else porTipo[p.falha!]++; }
  const acessos = passos.length;
  return { acessos, acertos, falhas: acessos - acertos, taxaAcerto: acessos ? acertos / acessos : 0, porTipo };
}

/** Tempo médio de acesso: o tempo do acerto mais a penalidade das falhas. */
export const tempoMedioDeAcesso = (taxaAcerto: number, tempoCache: number, penalidade: number): number =>
  tempoCache + (1 - taxaAcerto) * penalidade;

/** Lê um endereço digitado em decimal, em hexadecimal (0x1A) ou em binário (0b1010). */
export function lerEndereco(texto: string, enderecoBits: number): number | null {
  const t = texto.trim().toLowerCase();
  if (!t) return null;
  let n: number;
  if (/^0x[0-9a-f]+$/.test(t)) n = parseInt(t, 16);
  else if (/^0b[01]+$/.test(t)) n = parseInt(t.slice(2), 2);
  else if (/^\d+$/.test(t)) n = parseInt(t, 10);
  else return null;
  return n < 2 ** enderecoBits ? n : null;
}

export interface ExemploCache { id: string; nome: string; descricao: string; sequencia: number[]; config?: Partial<ConfigCache> }

export const EXEMPLOS_CACHE: ExemploCache[] = [
  {
    id: 'sequencial', nome: 'Leitura sequencial (localidade espacial)',
    descricao: 'Ler 0, 1, 2, 3… um byte de cada vez: o primeiro acesso a cada bloco falha e os seguintes acertam.',
    sequencia: Array.from({ length: 16 }, (_, i) => i),
  },
  {
    id: 'laco', nome: 'Laço repetido (localidade temporal)',
    descricao: 'Um laço que revisita os mesmos endereços: depois da primeira volta, só acertos.',
    sequencia: [...Array.from({ length: 8 }, (_, i) => i * 4), ...Array.from({ length: 8 }, (_, i) => i * 4), ...Array.from({ length: 8 }, (_, i) => i * 4)],
  },
  {
    id: 'conflito', nome: 'Conflito no mapeamento direto',
    descricao: 'Os endereços 0 e 32 disputam a mesma linha na cache direta de 8 linhas × 4 bytes: toda vez um expulsa o outro.',
    sequencia: [0, 32, 0, 32, 0, 32, 0, 32],
  },
  {
    id: 'capacidade', nome: 'Mais blocos que linhas (capacidade)',
    descricao: 'Percorrer 12 blocos duas vezes numa cache de 8 linhas: o que sai antes de ser reutilizado vira falha de capacidade.',
    sequencia: [...Array.from({ length: 12 }, (_, i) => i * 4), ...Array.from({ length: 12 }, (_, i) => i * 4)],
  },
];
