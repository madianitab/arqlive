import { Injectable, computed, signal } from '@angular/core';
import { EXEMPLOS_PIPELINE, ErroPipeline, PoliticaDesvio, lerPrograma, simularPipeline, tempoMulticore, tempoPipeline, tempoSemPipeline } from '../models/pipeline';

export type ModoPipeline = 'simular' | 'exercicios' | 'animacao';

@Injectable()
export class PipelineService {
  readonly exemplos = EXEMPLOS_PIPELINE;
  readonly modo = signal<ModoPipeline>('simular');
  readonly exemplo = signal(EXEMPLOS_PIPELINE[1].id);
  readonly programa = signal(EXEMPLOS_PIPELINE[1].programa);
  readonly forwarding = signal(false);
  readonly desvio = signal<PoliticaDesvio>('nao-tomado');

  /** Fórmulas da aula: K estágios, M instruções e tempo t de cada ciclo (ns). */
  readonly k = signal(5);
  readonly m = signal(1000);
  readonly t = signal(2);
  /** Fração paralelizável do programa (0 a 1) para a tabela de núcleos. */
  readonly paralelo = signal(0.95);
  readonly nucleos = [1, 2, 4, 8, 16];

  readonly lido = computed(() => {
    try { return { programa: lerPrograma(this.programa()), erro: '' }; }
    catch (e) {
      if (e instanceof ErroPipeline) return { programa: null, erro: `Linha ${e.linha}: ${e.message}` };
      throw e;
    }
  });
  readonly erro = computed(() => this.lido().erro);
  readonly resultado = computed(() => {
    const p = this.lido().programa;
    return p ? simularPipeline(p, { forwarding: this.forwarding(), desvio: this.desvio() }) : null;
  });
  /** Número de colunas (ciclos) do diagrama. */
  readonly colunas = computed(() => Array.from({ length: this.resultado()?.totalCiclos ?? 0 }, (_, i) => i + 1));

  readonly tSem = computed(() => tempoSemPipeline(this.k(), this.m(), this.t()));
  readonly tCom = computed(() => tempoPipeline(this.k(), this.m(), this.t()));
  readonly ganhoFormula = computed(() => this.tSem() / this.tCom());
  readonly tabelaNucleos = computed(() => this.nucleos.map(n => {
    const tempo = tempoMulticore(100, n, this.paralelo());
    return { nucleos: n, tempo, ganho: 100 / tempo };
  }));

  definirPrograma(texto: string) { this.programa.set(texto); this.exemplo.set(''); }
  carregarExemplo(id: string) {
    const e = EXEMPLOS_PIPELINE.find(x => x.id === id);
    if (!e) return;
    this.exemplo.set(id);
    this.programa.set(e.programa);
    if (e.opcoes?.forwarding !== undefined) this.forwarding.set(e.opcoes.forwarding);
  }
  definirModo(m: ModoPipeline) { this.modo.set(m); }
}
