import { Injectable, computed, signal } from '@angular/core';
import { IdMaquina, MAQUINAS, Passo, bitsDoEstado, codigoDoEstado, equacoesD, maquinaDe, pulsar } from '../models/sequenciais';

export type ModoSequencial = 'simular' | 'exercicios';

const MAX_HISTORICO = 12;

@Injectable()
export class SequenciaisService {
  readonly maquinas = MAQUINAS;
  readonly id = signal<IdMaquina>('lampada');
  readonly modo = signal<ModoSequencial>('simular');
  readonly estado = signal(0);
  /** Índice da opção de entrada escolhida para o próximo pulso. */
  readonly entradaSel = signal(0);
  readonly pulsos = signal(0);
  readonly historico = signal<Passo[]>([]);

  readonly maquina = computed(() => maquinaDe(this.id()));
  readonly nomeEstado = computed(() => this.maquina().estados[this.estado()]);
  readonly codigo = computed(() => codigoDoEstado(this.maquina(), this.estado()));
  readonly saidas = computed(() => this.maquina().saidas(this.estado()));
  readonly proximoEstado = computed(() => pulsar(this.maquina(), this.estado(), this.entradaSel()));
  readonly nFlipFlops = computed(() => bitsDoEstado(this.maquina()));
  readonly equacoes = computed(() => equacoesD(this.maquina()));
  readonly entradaTexto = computed(() => {
    const e = this.maquina().entrada;
    return e ? e.opcoes[this.entradaSel()] : '';
  });

  definirMaquina(id: IdMaquina) {
    this.id.set(id);
    this.reiniciar();
  }
  definirModo(m: ModoSequencial) { this.modo.set(m); }
  escolherEntrada(i: number) { this.entradaSel.set(i); }

  /** Um pulso de clock: o estado muda para o próximo. */
  pulso() {
    const m = this.maquina();
    const de = this.estado();
    const para = this.proximoEstado();
    this.pulsos.update(n => n + 1);
    this.historico.update(h => [{ pulso: this.pulsos(), entrada: this.entradaTexto(), de: m.estados[de], para: m.estados[para] }, ...h].slice(0, MAX_HISTORICO));
    this.estado.set(para);
  }

  reiniciar() {
    this.estado.set(this.maquina().inicial);
    this.entradaSel.set(0);
    this.pulsos.set(0);
    this.historico.set([]);
  }
}
