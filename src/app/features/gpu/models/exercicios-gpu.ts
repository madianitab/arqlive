import { Pergunta } from '../../comum/models/quiz';
import { compararCpuGpu, divergenciaWarp, indiceGlobal, lancarKernel, utilizacao, warpsParaEsconder } from './gpu';

const l1 = lancarKernel(1000, 256);
const l2 = lancarKernel(100, 64);
const par = divergenciaWarp('par');
const pequeno = compararCpuGpu(5, 20);
const grande = compararCpuGpu(10_000_000, 20);

export const EXERCICIOS_GPU: Pergunta[] = [
  {
    id: 'gpu-filosofia', tipo: 'escolha', tema: 'CPU × GPU',
    opcoes: ['A CPU é otimizada para baixa latência e flexibilidade; a GPU, para alto throughput.', 'A GPU é uma CPU com mais núcleos.', 'A CPU é otimizada para throughput e a GPU para baixa latência.', 'Não há diferença de projeto entre elas.'],
    resposta: 0,
    enunciado: 'Qual é a diferença de filosofia entre CPU e GPU?',
    explicacao: 'CPU: poucos núcleos complexos, controle sofisticado, tarefas sequenciais e irregulares (o carro esportivo). GPU: muitas unidades simples, paralelismo massivo (o ônibus).',
  },
  {
    id: 'gpu-onibus', tipo: 'escolha', tema: 'CPU × GPU',
    opcoes: ['GPU: a mesma operação aplicada a 10 milhões de elementos independentes.', 'CPU: a mesma operação aplicada a 10 milhões de elementos independentes.', 'GPU: uma tarefa cheia de decisões e dependências.', 'GPU: apenas 5 operações simples, com dados a transferir.'],
    resposta: 0,
    enunciado: 'Em qual caso a escolha indicada é a mais adequada?',
    explicacao: 'A GPU compensa com muitas operações semelhantes e independentes. Tarefas com muitas decisões e dependências, ou com poucas operações, são melhores na CPU.',
  },
  {
    id: 'gpu-pouco', tipo: 'texto', tema: 'CPU × GPU', aceitas: ['cpu'],
    enunciado: 'Apenas 5 operações simples e os dados precisam ser transferidos para a GPU. Quem termina primeiro: CPU ou GPU?',
    explicacao: `Neste modelo, a CPU leva ${pequeno.cpu} ns e a GPU ${pequeno.gpu} ns: o lançamento e a transferência custam mais que o cálculo.`,
  },
  {
    id: 'gpu-ganho', tipo: 'texto', tema: 'CPU × GPU', aceitas: ['gpu'],
    enunciado: 'Na aba Simulador, com 10.000.000 de elementos e 20 operações por elemento, quem vence: CPU ou GPU?',
    explicacao: `A GPU: ${Math.round(grande.gpu)} ns contra ${grande.cpu} ns da CPU (cerca de ${(grande.cpu / grande.gpu).toFixed(0)}×).`,
  },
  {
    id: 'gpu-host', tipo: 'texto', tema: 'CUDA', aceitas: ['cpu'],
    enunciado: 'No modelo CUDA, o host é a CPU ou a GPU? (e o device é o outro)',
    explicacao: 'Host = CPU (código de controle). Device = GPU (executa os kernels paralelos).',
  },
  {
    id: 'gpu-kernel', tipo: 'escolha', tema: 'CUDA',
    opcoes: ['Kernel é a função paralela; thread é uma instância dela.', 'Thread é a função e kernel é uma instância dela.', 'Kernel e thread são sinônimos.', 'Kernel é o conjunto de blocos de um grid.'],
    resposta: 0,
    enunciado: 'Qual é a relação entre kernel e thread?',
    explicacao: 'Kernel = função que será executada na GPU. Thread = instância individual dela; cada thread trabalha com um elemento diferente dos dados.',
  },
  {
    id: 'gpu-hierarquia', tipo: 'escolha', tema: 'CUDA',
    opcoes: ['Grid → bloco → thread (e as threads do bloco são divididas em warps).', 'Thread → grid → bloco.', 'Bloco → grid → thread.', 'Warp → grid → thread.'],
    resposta: 0,
    enunciado: 'Qual é a hierarquia de execução do CUDA, do maior para o menor?',
    explicacao: 'O kernel é lançado em um grid de blocos; cada bloco tem threads; o hardware as divide em warps de 32.',
  },
  {
    id: 'gpu-indice', tipo: 'numero', tema: 'Índice da thread', resposta: indiceGlobal(2, 4, 3),
    enunciado: 'blockIdx.x = 2, blockDim.x = 4, threadIdx.x = 3. Qual é o índice global i = blockIdx.x × blockDim.x + threadIdx.x?',
    dica: '2 × 4 + 3.',
    explicacao: `2 × 4 + 3 = ${indiceGlobal(2, 4, 3)}.`,
  },
  {
    id: 'gpu-blocos', tipo: 'numero', tema: 'Índice da thread', resposta: l1.blocos,
    enunciado: 'Um vetor de 1000 elementos é processado por blocos de 256 threads. Quantos blocos são necessários?',
    dica: 'O resultado é arredondado para cima: ceil(1000 ÷ 256).',
    explicacao: `ceil(1000 / 256) = ${l1.blocos} blocos, ou ${l1.threadsTotais} threads. Sobram ${l1.ociosas} threads, que o if (i < N) deixa sem trabalho.`,
  },
  {
    id: 'gpu-ociosas', tipo: 'numero', tema: 'Índice da thread', resposta: l1.ociosas,
    enunciado: 'No lançamento anterior (1000 elementos, 4 blocos de 256), quantas threads ficam sem trabalho por causa do if (i < N)?',
    explicacao: `4 × 256 − 1000 = ${l1.ociosas} threads.`,
  },
  {
    id: 'gpu-soma', tipo: 'numero', tema: 'Soma de vetores', resposta: 33,
    enunciado: 'Com A = [10, 20, 30, 40, 50, 60] e B = [1, 2, 3, 4, 5, 6], qual valor a thread 2 escreve em C[2]?',
    explicacao: 'A thread i soma A[i] + B[i]: 30 + 3 = 33. O vetor C fica [11, 22, 33, 44, 55, 66].',
  },
  {
    id: 'gpu-warp', tipo: 'numero', tema: 'Warp', resposta: 32,
    enunciado: 'Quantas threads tem um warp na arquitetura NVIDIA?',
    explicacao: '1 warp = 32 threads, executadas no modelo SIMT (uma instrução, várias threads).',
  },
  {
    id: 'gpu-warps-bloco', tipo: 'numero', tema: 'Warp', resposta: l2.warpsPorBloco,
    enunciado: 'Um bloco tem 64 threads. Em quantos warps o hardware o divide?',
    explicacao: `64 ÷ 32 = ${l2.warpsPorBloco} warps por bloco.`,
  },
  {
    id: 'gpu-simt', tipo: 'texto', tema: 'Warp', aceitas: ['simt'],
    enunciado: 'Qual é a sigla do modelo em que as threads de um warp executam a mesma instrução? (Single Instruction, Multiple Threads)',
    explicacao: 'SIMT.',
  },
  {
    id: 'gpu-diverge', tipo: 'numero', tema: 'Divergência', resposta: par.passos,
    enunciado: 'Num warp, as threads pares seguem o caminho A e as ímpares seguem o caminho B. Quantos passos o warp gasta?',
    dica: 'Um passo por caminho diferente.',
    explicacao: `${par.passos} passos: o hardware executa A com as pares e depois B com as ímpares, e metade das threads espera em cada passo.`,
  },
  {
    id: 'gpu-diverge-ef', tipo: 'numero', tema: 'Divergência', resposta: par.eficiencia * 100,
    enunciado: 'Qual é a porcentagem de aproveitamento do warp na pergunta anterior?',
    explicacao: `${par.eficiencia * 100}%: em cada um dos 2 passos, só 16 das 32 posições trabalham.`,
  },
  {
    id: 'gpu-latencia', tipo: 'escolha', tema: 'Latência',
    opcoes: ['Executando outros warps enquanto um espera a memória.', 'Eliminando a memória.', 'Reduzindo o número de threads.', 'Aumentando a latência da memória.'],
    resposta: 0,
    enunciado: 'Como a GPU esconde a latência da memória?',
    explicacao: 'O paralelismo é usado para esconder a latência: enquanto o warp 0 aguarda a memória, os warps 1, 2 e 3 executam.',
  },
  {
    id: 'gpu-warps-esconder', tipo: 'numero', tema: 'Latência', resposta: warpsParaEsconder(10, 30),
    enunciado: 'Cada warp calcula 10 ciclos e espera 30 ciclos pela memória. Quantos warps mantêm a unidade 100% ocupada?',
    dica: '(10 + 30) ÷ 10.',
    explicacao: `(10 + 30) / 10 = ${warpsParaEsconder(10, 30)} warps. Com 2 warps a ocupação é de ${utilizacao(2, 10, 30) * 100}%.`,
  },
  {
    id: 'gpu-flops', tipo: 'escolha', tema: 'Desempenho',
    opcoes: ['Não: o desempenho real depende do acesso à memória, da transferência de dados e do algoritmo.', 'Sim, sempre.', 'Sim, mas só em jogos.', 'Não: FLOPS não medem nada.'],
    resposta: 0,
    enunciado: 'Uma GPU com mais FLOPS teóricos sempre executa qualquer algoritmo mais rápido?',
    explicacao: 'FLOPS teórico ≠ desempenho real. Também importam a transferência CPU ↔ GPU, a quantidade de paralelismo e as características da aplicação.',
  },
  {
    id: 'gpu-gpgpu', tipo: 'escolha', tema: 'GPGPU e CUDA',
    opcoes: ['GPGPU é a ideia de usar a GPU para propósito geral; CUDA é a plataforma da NVIDIA para isso.', 'São a mesma coisa.', 'CUDA é a ideia e GPGPU é a plataforma da NVIDIA.', 'GPGPU só serve para jogos.'],
    resposta: 0,
    enunciado: 'Qual é a diferença entre GPGPU e CUDA?',
    explicacao: 'GPGPU é o conceito (General-Purpose computing on GPUs). CUDA (Compute Unified Device Architecture) é o modelo/plataforma de programação da NVIDIA.',
  },
];
