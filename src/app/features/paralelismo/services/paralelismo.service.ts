import { Injectable, computed, signal } from '@angular/core';
import { ErroParalelismo, Emissao, PROGRAMA_EXEMPLO, corrida, emitir, granularidade } from '../models/paralelismo';

export type ModoParalelismo = 'simular' | 'exercicios' | 'animacao';
export type Experimento = 'emissao' | 'corrida' | 'granularidade';

function tentar<T>(f: () => T): { valor: T | null; erro: string } {
  try { return { valor: f(), erro: '' }; }
  catch (e) { if (e instanceof ErroParalelismo) return { valor: null, erro: e.message }; throw e; }
}

@Injectable()
export class ParalelismoService {
  readonly modo = signal<ModoParalelismo>('simular');
  readonly experimento = signal<Experimento>('emissao');
  readonly experimentos: { id: Experimento; nome: string }[] = [
    { id: 'emissao', nome: 'Superescalar × VLIW' },
    { id: 'corrida', nome: 'Condição de corrida' },
    { id: 'granularidade', nome: 'Granularidade' },
  ];
  readonly programa = PROGRAMA_EXEMPLO;

  // emissão
  readonly largura = signal(2);
  readonly emissoes: { id: Emissao; nome: string }[] = [
    { id: 'em-ordem', nome: 'Superescalar em ordem' },
    { id: 'fora-de-ordem', nome: 'Superescalar fora de ordem' },
    { id: 'vliw', nome: 'VLIW (compilador)' },
  ];
  private readonly r = computed(() => tentar(() => this.emissoes.map(e => ({ ...e, res: emitir(this.programa, this.largura(), e.id) }))));
  readonly emissao = computed(() => this.r().valor ?? []);
  readonly erroEmissao = computed(() => this.r().erro);

  // corrida
  readonly threads = signal(2);
  readonly trava = signal(false);
  private readonly c = computed(() => tentar(() => corrida(this.threads(), this.trava())));
  readonly corrida = computed(() => this.c().valor);
  readonly erroCorrida = computed(() => this.c().erro);

  // granularidade
  readonly trabalho = signal(1000);
  readonly tarefas = signal(8);
  readonly nucleos = signal(4);
  readonly overhead = signal(2);
  private readonly g = computed(() => tentar(() => granularidade(this.trabalho(), this.tarefas(), this.nucleos(), this.overhead())));
  readonly gran = computed(() => this.g().valor);
  readonly erroGran = computed(() => this.g().erro);

  definirModo(m: ModoParalelismo) { this.modo.set(m); }
  numero(t: unknown): number { const s = String(t ?? '').trim().replace(',', '.'); return s === '' ? NaN : Number(s); }
}
