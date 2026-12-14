import { Pergunta } from '../../comum/models/quiz';
import { CONFIG_PADRAO, ConfigCache, dividirEndereco, estatisticas, simular, tempoMedioDeAcesso } from './cache';

const cfg = (extra: Partial<ConfigCache> = {}): ConfigCache => ({ ...CONFIG_PADRAO, ...extra });
const bin = (n: number, bits: number) => n.toString(2).padStart(bits, '0');

/** Acerto/falha de cada acesso, como "FAFA" (F = falha, A = acerto). */
const resultado = (c: ConfigCache, seq: number[]) => simular(c, seq).map(p => (p.acerto ? 'A' : 'F')).join('');

const direto = cfg();
const seq1 = [0, 4, 8, 0, 4, 32, 0];
const r1 = resultado(direto, seq1);
const e1 = estatisticas(simular(direto, seq1));
const f1 = dividirEndereco(0b101_011_10, direto);
const seqSeq = [0, 1, 2, 3, 4, 5, 6, 7];
const rSeq = estatisticas(simular(direto, seqSeq));
const conflito = estatisticas(simular(direto, [0, 32, 0, 32]));
const duasVias = estatisticas(simular(cfg({ vias: 2 }), [0, 32, 0, 32]));
const tmaEx = tempoMedioDeAcesso(0.9, 1, 20);

export const EXERCICIOS_CACHE: Pergunta[] = [
  // ───────────── conceitos ─────────────
  {
    id: 'ch-hit', tipo: 'escolha', tema: 'Acerto e falha',
    opcoes: ['Hit é quando o dado está na cache; miss é quando é preciso buscá-lo na memória principal.', 'Hit é a falha de página; miss é o acerto.', 'Hit e miss só existem na memória secundária.', 'Miss é quando a cache está cheia.'],
    resposta: 0,
    enunciado: 'O que são hit e miss na memória cache?',
    explicacao: 'Hit (acerto): a informação foi encontrada na cache, em tempo muito pequeno. Miss (falha): é preciso buscar o bloco na memória principal, o que aumenta bastante o tempo.',
  },
  {
    id: 'ch-bloco', tipo: 'escolha', tema: 'Acerto e falha',
    opcoes: ['Traz o bloco inteiro, aproveitando a localidade espacial.', 'Traz só o byte pedido.', 'Traz toda a memória principal.', 'Não traz nada: apenas marca a linha como inválida.'],
    resposta: 0,
    enunciado: 'Quando ocorre um miss, o que a cache copia da memória principal?',
    explicacao: 'Um bloco inteiro (uma linha da cache): se a CPU usou o endereço 1002, é provável que use logo o 1003, o 1004…',
  },
  // ───────────── campos do endereço ─────────────
  {
    id: 'ch-offset', tipo: 'numero', tema: 'Campos do endereço', resposta: 5,
    enunciado: 'Quantos bits de offset tem um endereço, se o bloco da cache tem 32 bytes?',
    dica: 'Com n bits de offset você escolhe um entre 2ⁿ bytes do bloco.',
    explicacao: '32 = 2⁵, então o offset tem 5 bits.',
  },
  {
    id: 'ch-indice', tipo: 'numero', tema: 'Campos do endereço', resposta: 3,
    enunciado: 'Numa cache de mapeamento direto com 8 linhas, quantos bits tem o índice?',
    explicacao: '8 linhas = 2³, então o índice tem 3 bits.',
  },
  {
    id: 'ch-tag', tipo: 'numero', tema: 'Campos do endereço', resposta: 8,
    enunciado: 'Num endereço de 16 bits, com bloco de 32 bytes e cache direta de 8 linhas, quantos bits tem a tag?',
    dica: 'tag = bits do endereço − índice − offset.',
    explicacao: '16 − 3 (índice) − 5 (offset) = 8 bits de tag.',
  },
  {
    id: 'ch-indice-assoc', tipo: 'numero', tema: 'Campos do endereço', resposta: 0,
    enunciado: 'Quantos bits de índice tem uma cache totalmente associativa?',
    explicacao: 'Nenhum: o bloco pode ficar em qualquer linha, então não há índice; a tag é comparada com todas as linhas.',
  },
  {
    id: 'ch-campos', tipo: 'texto', tema: 'Campos do endereço', aceitas: [String(f1.indice)],
    enunciado: 'Cache direta de 8 linhas e blocos de 4 bytes, endereços de 8 bits. No endereço 10101110 (tag | índice | offset), em qual linha o bloco será guardado? (número da linha)',
    contexto: 'Cortes: tag = 3 bits, índice = 3 bits, offset = 2 bits.',
    dica: 'Separe 101 | 011 | 10 e leia o índice em decimal.',
    explicacao: `10101110 = 101 | 011 | 10: tag 5, índice ${f1.indice} (011), offset ${f1.offset}. O bloco vai para a linha ${f1.indice}.`,
  },
  {
    id: 'ch-offset-eq', tipo: 'texto', tema: 'Campos do endereço', aceitas: [bin(f1.tag, f1.tagBits)],
    enunciado: 'No mesmo endereço 10101110, qual é a tag em binário (3 bits)?',
    explicacao: `Os 3 primeiros bits: ${bin(f1.tag, f1.tagBits)}.`,
  },
  // ───────────── simulação ─────────────
  {
    id: 'ch-seq-falhas', tipo: 'numero', tema: 'Simulação', resposta: rSeq.falhas,
    enunciado: 'Cache direta de 8 linhas com blocos de 4 bytes, começando vazia. A CPU lê os endereços 0, 1, 2, 3, 4, 5, 6, 7. Quantas falhas ocorrem?',
    dica: 'Cada bloco tem 4 bytes: quais blocos esses endereços usam?',
    explicacao: `Os endereços 0–3 estão no bloco 0 e 4–7 no bloco 1: só o primeiro acesso a cada bloco falha. Total: ${rSeq.falhas} falhas e ${rSeq.acertos} acertos (localidade espacial).`,
  },
  {
    id: 'ch-seq', tipo: 'texto', tema: 'Simulação', aceitas: [r1.toLowerCase()],
    enunciado: 'Mesma cache (direta, 8 linhas, blocos de 4 bytes, vazia). A CPU lê 0, 4, 8, 0, 4, 32, 0. Escreva o resultado de cada acesso, com F para falha e A para acerto (ex.: FFAAFAF).',
    contexto: 'Blocos 0, 1, 2, 0, 1, 8, 0 → linhas 0, 1, 2, 0, 1, 0, 0 (o bloco 8 cai na linha 0, como o bloco 0).',
    dica: 'O endereço 32 (bloco 8) expulsa o bloco 0 da linha 0.',
    explicacao: `Resultado: ${r1.split('').join(' ')}. O 32 usa a linha 0 e expulsa o bloco 0, então o último acesso ao 0 falha de novo (${e1.falhas} falhas, ${e1.acertos} acertos).`,
  },
  {
    id: 'ch-conflito', tipo: 'numero', tema: 'Simulação', resposta: conflito.acertos,
    enunciado: 'Cache direta de 8 linhas × 4 bytes. A CPU lê 0, 32, 0, 32. Quantos acertos ocorrem?',
    dica: 'Os endereços 0 e 32 vão para a mesma linha?',
    explicacao: 'Bloco 0 e bloco 8 caem na linha 0: cada um expulsa o outro. Nenhum acerto: são falhas de conflito.',
  },
  {
    id: 'ch-duas-vias', tipo: 'numero', tema: 'Simulação', resposta: duasVias.acertos,
    enunciado: 'Agora a cache é associativa por conjunto de 2 vias (8 linhas × 4 bytes) e a CPU lê 0, 32, 0, 32. Quantos acertos?',
    dica: 'Com 2 vias, os dois blocos cabem no mesmo conjunto.',
    explicacao: 'O conjunto tem duas linhas: os blocos 0 e 8 convivem. Só as 2 primeiras leituras falham (compulsórias) e as outras 2 acertam.',
  },
  {
    id: 'ch-3cs', tipo: 'escolha', tema: 'Tipos de falha',
    opcoes: ['Compulsória', 'Capacidade', 'Conflito', 'Nenhuma: toda falha pode ser evitada'],
    resposta: 0,
    enunciado: 'A cache está vazia e a CPU acessa um bloco pela primeira vez. Que tipo de falha acontece?',
    explicacao: 'Falha compulsória: é o primeiro acesso ao bloco e não pode ser evitada.',
  },
  {
    id: 'ch-3cs-conflito', tipo: 'escolha', tema: 'Tipos de falha',
    opcoes: ['Conflito', 'Compulsória', 'Capacidade', 'Nenhuma: foi um acerto'],
    resposta: 0,
    enunciado: 'Há linhas livres na cache, mas dois blocos disputam a mesma linha no mapeamento direto e se expulsam. Que tipo de falha é essa?',
    explicacao: 'Falha de conflito: blocos disputam o mesmo local da cache. Associatividade maior reduz esse tipo de falha.',
  },
  // ───────────── substituição e desempenho ─────────────
  {
    id: 'ch-lru', tipo: 'escolha', tema: 'Substituição',
    opcoes: ['LRU: o bloco menos utilizado recentemente.', 'FIFO: o último que entrou.', 'O bloco com a maior tag.', 'O bloco mais antigo, sempre, em qualquer política.'],
    resposta: 0,
    enunciado: 'Numa cache cheia, qual bloco o algoritmo LRU remove?',
    explicacao: 'LRU remove o bloco que ficou mais tempo sem ser usado. O FIFO remove o primeiro que entrou, mesmo que ainda esteja sendo usado.',
  },
  {
    id: 'ch-tma', tipo: 'numero', tema: 'Desempenho', resposta: tmaEx,
    tolerancia: 0.01,
    enunciado: 'Uma cache tem tempo de acerto de 1 ciclo, penalidade de falha de 20 ciclos e taxa de acerto de 90%. Qual é o tempo médio de acesso, em ciclos?',
    dica: 'tempo médio = tempo de acerto + taxa de falha × penalidade.',
    explicacao: `1 + 0,10 × 20 = ${tmaEx.toFixed(0)} ciclos.`,
  },
];
