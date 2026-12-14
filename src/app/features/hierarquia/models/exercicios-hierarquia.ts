import { Pergunta } from '../../comum/models/quiz';
import { NIVEIS_PADRAO, bitsParaEnderecar, capacidade, larguraBandaMBs, tempoMedioHierarquia, tempoTransferencia } from './hierarquia';

const c2k = capacidade(11, 16);
const tn1 = tempoTransferencia(0.02, 600e6, 500e6);
const tn2 = tempoTransferencia(0.01, 500e6, 1e9);
const medio = tempoMedioHierarquia(NIVEIS_PADRAO).tempoMedio;
const cache2 = tempoMedioHierarquia([{ nome: 'Cache', tempo: 2, acerto: 0.9 }, { nome: 'RAM', tempo: 100, acerto: 1 }]).tempoMedio;
const arred = (x: number) => Math.round(x * 100) / 100;

export const EXERCICIOS_HIERARQUIA: Pergunta[] = [
  {
    id: 'hm-ordem', tipo: 'escolha', tema: 'Hierarquia',
    opcoes: ['Registradores, cache, memória principal, memória externa.', 'Cache, registradores, memória externa, memória principal.', 'Memória principal, cache, registradores, memória externa.', 'Registradores, memória principal, cache, memória externa.'],
    resposta: 0,
    enunciado: 'Ordene as memórias da mais rápida para a mais lenta.',
    explicacao: 'Registradores (1º), cache (2º), memória principal (3º) e memória externa (4º). Quanto mais perto da CPU, mais rápida, mais cara e menor.',
  },
  {
    id: 'hm-tres', tipo: 'escolha', tema: 'Hierarquia',
    opcoes: ['Não existe uma memória ao mesmo tempo muito rápida, muito grande e muito barata.', 'A CPU não consegue usar memória rápida.', 'A memória rápida é sempre mais barata.', 'Só existe um tipo de memória.'],
    resposta: 0,
    enunciado: 'Por que os computadores usam vários tipos de memória organizados em hierarquia?',
    explicacao: 'Maior velocidade → maior custo por bit; maior capacidade → menor custo por bit e menor velocidade. A hierarquia combina níveis.',
  },
  {
    id: 'hm-localidade', tipo: 'escolha', tema: 'Hierarquia',
    opcoes: ['Temporal: o que foi usado agora será usado de novo em breve; espacial: os dados vizinhos são usados juntos.', 'Temporal: os dados vizinhos são usados juntos; espacial: o dado volta em breve.', 'As duas dizem que cada dado só é usado uma vez.', 'Localidade é a distância entre a CPU e a RAM.'],
    resposta: 0,
    enunciado: 'O que são localidade temporal e localidade espacial?',
    explicacao: 'Contadores e laços mostram a temporal; um vetor percorrido em ordem mostra a espacial (por isso a cache copia blocos inteiros).',
  },
  {
    id: 'hm-sram', tipo: 'escolha', tema: 'Tecnologias',
    opcoes: ['SRAM (cache): 6 transistores por célula, rápida e cara. DRAM (memória principal): 1 transistor e 1 capacitor, mais lenta e barata, com refresh.', 'SRAM: 1 transistor e 1 capacitor, com refresh.', 'As duas precisam de refresh.', 'DRAM é usada na cache.'],
    resposta: 0,
    enunciado: 'Qual é a diferença entre SRAM e DRAM?',
    explicacao: 'A DRAM guarda carga em capacitores que vazam e precisam de refresh; a SRAM não precisa, mas ocupa mais espaço e custa mais.',
  },
  {
    id: 'hm-volatil', tipo: 'escolha', tema: 'Tecnologias',
    opcoes: ['RAM e cache.', 'RAM e Flash.', 'Cache e ROM.', 'ROM e Flash.'],
    resposta: 0,
    enunciado: 'Qual alternativa tem SOMENTE memórias voláteis?',
    explicacao: 'RAM e cache perdem os dados sem energia. ROM e Flash são não voláteis.',
  },
  {
    id: 'hm-acesso', tipo: 'escolha', tema: 'Tipos de acesso',
    opcoes: ['Aleatório: cada posição tem endereço próprio e o tempo de acesso é constante.', 'Aleatório: precisa passar por todos os registros anteriores.', 'Sequencial: o tempo de acesso é sempre o mesmo.', 'Associativo: acessa por posição física.'],
    resposta: 0,
    enunciado: 'O que caracteriza o acesso aleatório (como na RAM)?',
    explicacao: 'No sequencial (fita) o tempo depende da posição anterior; no direto (HD) há um salto e depois uma busca sequencial; no associativo a busca é por conteúdo.',
  },
  {
    id: 'hm-cap-bytes', tipo: 'numero', tema: 'Capacidade', resposta: c2k.bytes,
    enunciado: 'O espaço de endereçamento tem 2 K células e cada célula tem 16 bits. Qual é a capacidade da memória em bytes? (T = M × N)',
    dica: '2 K = 2048 células.',
    explicacao: `2048 × 16 = ${c2k.bits} bits = ${c2k.bytes} bytes (4 KiB).`,
  },
  {
    id: 'hm-bits-end', tipo: 'numero', tema: 'Capacidade', resposta: bitsParaEnderecar(65536),
    enunciado: 'Quantos bits de endereço são necessários para endereçar 64 KiB, com células de 1 byte?',
    dica: '64 KiB = 65536 posições = 2^?',
    explicacao: '65536 = 2^16: são 16 bits de endereço.',
  },
  {
    id: 'hm-32bits', tipo: 'numero', tema: 'Capacidade', resposta: capacidade(32, 8).bytes / 2 ** 30,
    enunciado: 'Um processador com endereços de 32 bits e células de 1 byte acessa quantos GiB de memória?',
    explicacao: '2^32 bytes = 4 GiB.',
  },
  {
    id: 'hm-tn1', tipo: 'numero', tema: 'Tempo de transferência', resposta: arred(tn1), tolerancia: 0.005,
    enunciado: 'Memória de acesso não aleatório: qual é o tempo médio para transferir 600 megabits, se o tempo médio de acesso é 0,02 s e a taxa é 500 Mbps? (em segundos)',
    dica: 'TN = TA + N ÷ R.',
    explicacao: `TN = 0,02 + 600 / 500 = 0,02 + 1,2 = ${arred(tn1)} s.`,
  },
  {
    id: 'hm-tn2', tipo: 'numero', tema: 'Tempo de transferência', resposta: arred(tn2), tolerancia: 0.005,
    enunciado: 'E para transferir 500 Mbits, com tempo de acesso de 0,01 s e taxa de 1 Gbps? (em segundos)',
    explicacao: `TN = 0,01 + 500 / 1000 = ${arred(tn2)} s.`,
  },
  {
    id: 'hm-medio2', tipo: 'numero', tema: 'Tempo médio', resposta: cache2,
    enunciado: 'Cache com tempo de acesso de 2 ns e taxa de acerto de 90%; a memória principal leva mais 100 ns nas falhas. Qual é o tempo médio de acesso (ns)?',
    dica: 'tempo médio = 2 + 0,1 × 100.',
    explicacao: `2 + 0,1 × 100 = ${cache2} ns.`,
  },
  {
    id: 'hm-medio3', tipo: 'numero', tema: 'Tempo médio', resposta: medio,
    enunciado: 'Cache de 1 ns com 95% de acerto; memória principal de 60 ns com 99,9% de acerto dos acessos que chegam a ela; SSD de 100.000 ns. Qual é o tempo médio (ns)?',
    dica: 't₁ + falha₁ × (t₂ + falha₂ × t₃).',
    explicacao: `1 + 0,05 × (60 + 0,001 × 100000) = 1 + 0,05 × 160 = ${medio} ns.`,
  },
  {
    id: 'hm-ddr', tipo: 'escolha', tema: 'DDR',
    opcoes: ['Transfere dados na subida e na descida do clock, praticamente dobrando a taxa sem dobrar a frequência.', 'Transfere só na subida do clock.', 'Usa dois relógios separados.', 'Dobra a frequência do clock e a tensão.'],
    resposta: 0,
    enunciado: 'O que significa Double Data Rate?',
    explicacao: 'A SDRAM transfere só na subida do clock; a DDR, nas duas bordas.',
  },
  {
    id: 'hm-ddr-banda', tipo: 'numero', tema: 'DDR', resposta: larguraBandaMBs(400),
    enunciado: 'Uma memória DDR-400 faz 400 megatransferências por segundo em um barramento de 64 bits (8 bytes). Qual é a largura de banda em MB/s?',
    dica: '400 × 8.',
    explicacao: '400 MT/s × 8 bytes = 3200 MB/s, o valor da especificação da DDR.',
  },
  {
    id: 'hm-ddr-mts', tipo: 'numero', tema: 'DDR', resposta: 1600,
    enunciado: 'Uma DDR3 com clock de barramento de 800 MHz faz quantas MT/s?',
    dica: 'Duas transferências por ciclo.',
    explicacao: '2 × 800 = 1600 MT/s (DDR3-1600), ou 12800 MB/s.',
  },
];
