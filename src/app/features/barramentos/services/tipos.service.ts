import { Injectable, computed, signal } from '@angular/core';
import { DISPOSITIVOS_PADRAO, DispositivoBarramento, ESCRAVOS_PADRAO, Escravo, MetodoArbitragem, arbitrar, compararBarramentos, compararTemporizacao, validarPrioridades, validarTemporizacao, validarTransferencia } from '../models/tipos';

export type ModoTipos = 'simular' | 'exercicios' | 'animacao';

@Injectable()
export class TiposService {
  readonly modo = signal<ModoTipos>('simular');
  readonly metodo = signal<MetodoArbitragem>('centralizada');
  readonly dispositivos = signal<DispositivoBarramento[]>(DISPOSITIVOS_PADRAO.map(d => ({ ...d })));

  readonly palavras = signal(8);
  readonly esperas = signal(2);
  readonly linhasEndereco = signal(16);
  readonly linhasDados = signal(32);

  readonly cicloNs = signal(20);
  readonly handshakeNs = signal(4);
  readonly escravos = signal<Escravo[]>(ESCRAVOS_PADRAO.map(e => ({ ...e })));

  readonly erroPrioridades = computed(() => (this.metodo() === 'distribuida' ? validarPrioridades(this.dispositivos()) : ''));
  readonly arbitragem = computed(() => (this.erroPrioridades() ? null : arbitrar(this.dispositivos(), this.metodo())));

  private readonly paramT = computed(() => ({ palavras: this.palavras(), esperas: this.esperas(), linhasEndereco: this.linhasEndereco(), linhasDados: this.linhasDados() }));
  readonly erroTransf = computed(() => validarTransferencia(this.paramT()));
  readonly barramentos = computed(() => (this.erroTransf() ? [] : compararBarramentos(this.paramT())));

  readonly erroTemp = computed(() => validarTemporizacao(this.cicloNs(), this.handshakeNs(), this.escravos()));
  readonly temporizacao = computed(() => (this.erroTemp() ? [] : compararTemporizacao(this.cicloNs(), this.handshakeNs(), this.escravos())));

  alternarRequisicao(i: number) { this.dispositivos.update(l => l.map((d, j) => (j === i ? { ...d, requisita: !d.requisita } : d))); }
  definirPrioridade(i: number, v: number) { this.dispositivos.update(l => l.map((d, j) => (j === i ? { ...d, prioridade: v } : d))); }
  definirTempoEscravo(i: number, v: number) { this.escravos.update(l => l.map((e, j) => (j === i ? { ...e, tempo: v } : e))); }
  definirModo(m: ModoTipos) { this.modo.set(m); }
  inteiro(texto: string): number { return texto.trim() === '' ? NaN : Number(texto); }
}
