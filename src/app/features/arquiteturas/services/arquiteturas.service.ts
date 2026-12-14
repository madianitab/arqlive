import { Injectable, computed, signal } from '@angular/core';
import { ARQUITETURAS, ErroExpressao, Maquina, lerAtribuicao, tempoExecucaoUs, traduzirTodas, validarMaquina } from '../models/arquiteturas';

export type ModoArquiteturas = 'simular' | 'exercicios' | 'animacao';

export const EXEMPLOS_EXPRESSAO = ['C = A + B', 'D = A + B * C', 'E = (A + B) * (C - D)', 'X = A - (B + C)'];

@Injectable()
export class ArquiteturasService {
  readonly modo = signal<ModoArquiteturas>('simular');
  readonly expressao = signal(EXEMPLOS_EXPRESSAO[0] ?? '');
  readonly exemplos = EXEMPLOS_EXPRESSAO;
  readonly arquiteturas = ARQUITETURAS;

  readonly repeticoes = signal(1_000_000);
  readonly cpiCisc = signal(5);
  readonly cpiRisc = signal(1.2);
  readonly clockMHz = signal(2000);

  readonly lido = computed(() => {
    try { return { atribuicao: lerAtribuicao(this.expressao()), erro: '' }; }
    catch (e) {
      if (e instanceof ErroExpressao) return { atribuicao: null, erro: e.message };
      throw e;
    }
  });
  readonly erro = computed(() => this.lido().erro);
  readonly programas = computed(() => { const a = this.lido().atribuicao; return a ? traduzirTodas(a) : []; });
  readonly nome = (id: string) => ARQUITETURAS.find(a => a.id === id)?.nome ?? id;
  /** Menor número de acessos à memória, para destacar. */
  readonly menorAcessos = computed(() => Math.min(...this.programas().map(p => p.acessosMemoria)));

  private readonly instrCisc = computed(() => this.programas().find(p => p.arquitetura === 'memoria-memoria')?.total ?? 0);
  private readonly instrRisc = computed(() => this.programas().find(p => p.arquitetura === 'registrador-registrador')?.total ?? 0);

  readonly maquinas = computed<Maquina[]>(() => [
    { nome: 'CISC (memória–memória)', instrucoes: this.instrCisc() * this.repeticoes(), cpi: this.cpiCisc(), clockMHz: this.clockMHz() },
    { nome: 'RISC (registrador–registrador)', instrucoes: this.instrRisc() * this.repeticoes(), cpi: this.cpiRisc(), clockMHz: this.clockMHz() },
  ]);
  readonly erroMaquinas = computed(() => (this.programas().length ? this.maquinas().map(validarMaquina).find(e => e) ?? '' : ''));
  readonly tempos = computed(() => (this.erroMaquinas() || !this.programas().length ? [] : this.maquinas().map(m => ({ ...m, tempoUs: tempoExecucaoUs(m) }))));

  definirModo(m: ModoArquiteturas) { this.modo.set(m); }
  numero(texto: string): number { return texto.trim() === '' ? NaN : Number(texto.replace(',', '.')); }
}
