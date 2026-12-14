import { Component, OnDestroy, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Animador } from '../../../comum/models/animador';
import { AnimacaoControlesComponent } from '../../../comum/components/animacao-controles/animacao-controles.component';
import { MetodoES, NOMES_METODO, Segmento, TipoSegmento, roubosPorPalavra } from '../../models/es';
import { ESService } from '../../services/es.service';

const DESCRICAO: Record<TipoSegmento, string> = {
  util: 'A UCP executa o programa.',
  espera: 'A UCP espera o dispositivo (consulta o estado repetidamente).',
  es: 'A UCP transfere uma palavra entre o dispositivo e a memória.',
  interrupcao: 'A UCP atende a interrupção: salva o contexto, trata e volta.',
  roubo: 'O DMA toma o barramento por um ciclo e move a palavra direto para a memória.',
  setup: 'A UCP programa o controlador de DMA (endereço, quantidade, sentido).',
};

@Component({
  selector: 'app-animacao-es',
  standalone: true,
  imports: [FormsModule, AnimacaoControlesComponent],
  styleUrls: ['../../../../ui/styles/sim-viz.css', '../../../../ui/styles/sim-config.css', '../../../comum/styles/animacao.css'],
  template: `
    <div class="anim">
      @if (sim.erro()) {
        <p class="dica" role="alert">{{ sim.erro() }}</p>
      }
      @if (segmento(); as s) {
        <div class="anim-topo">
          <select class="form-control" aria-label="Método de E/S" [ngModel]="metodo()" (ngModelChange)="trocar($event)">
            @for (m of metodos; track m) { <option [value]="m">{{ nomes[m] }}</option> }
          </select>
        </div>
        <app-animacao-controles [anim]="anim"></app-animacao-controles>
        <div class="barra" aria-label="Linha do tempo">
          @for (g of segmentos(); track $index) {
            <div class="seg" [class]="'seg t-' + g.tipo" [class.feito]="$index < anim.posicao()" [class.atual]="$index === anim.posicao()" [style.flex]="g.ciclos"></div>
          }
        </div>
        <div class="anim-linha">
          <div class="caixa" [class.ativa]="ucpAtiva()" [class.warn]="s.tipo === 'espera'" [class.err]="s.tipo === 'interrupcao'" [class.dim]="s.tipo === 'roubo'">
            <div class="nome">UCP</div>
            <div class="valor">{{ estadoUcp() }}</div>
          </div>
          <div class="seta" [class.ativa]="s.tipo === 'es'">⇄</div>
          <div class="caixa" [class.ativa]="dispAtivo()">
            <div class="nome">Dispositivo</div>
            <div class="valor">{{ dispAtivo() ? 'prepara o dado' : 'ocioso' }}</div>
          </div>
          @if (metodo() === 'dma') {
            <div class="seta" [class.ativa]="s.tipo === 'roubo'">⇄</div>
            <div class="caixa" [class.ativa]="s.tipo === 'roubo' || s.tipo === 'setup'">
              <div class="nome">Controlador DMA</div>
              <div class="valor">{{ s.tipo === 'roubo' ? 'move uma palavra' : s.tipo === 'setup' ? 'recebe a programação' : 'aguarda' }}</div>
            </div>
          }
          <div class="seta" [class.ativa]="s.tipo === 'es' || s.tipo === 'roubo'">⇄</div>
          <div class="caixa" [class.ativa]="s.tipo === 'es' || s.tipo === 'roubo'">
            <div class="nome">Memória</div>
            <div class="valor">{{ palavras() }} / {{ sim.palavras() }} palavras</div>
          </div>
        </div>
        <div class="efeito">{{ descricao[s.tipo] }} ({{ s.ciclos }} ciclos)</div>
        <p class="dica">Tempo até agora: {{ ciclosAte() }} ciclos. A fração em que a UCP trabalhou no programa é o que muda de um método para outro.</p>
      }
    </div>
  `,
})
export class AnimacaoEsComponent implements OnDestroy {
  readonly sim = inject(ESService);
  readonly anim = new Animador(1100);
  readonly metodos: MetodoES[] = ['programada', 'interrupcao', 'dma'];
  readonly nomes = NOMES_METODO;
  readonly descricao = DESCRICAO;
  readonly metodo = signal<MetodoES>('programada');

  readonly segmentos = computed<Segmento[]>(() => this.sim.metodos().find(m => m.metodo === this.metodo())?.segmentos ?? []);
  readonly segmento = computed<Segmento | null>(() => this.segmentos()[this.anim.posicao()] ?? null);

  constructor() {
    effect(() => this.anim.definirTotal(this.segmentos().length || 1), { allowSignalWrites: true });
  }

  trocar(m: MetodoES): void { this.metodo.set(m); this.anim.reiniciar(); }
  ucpAtiva(): boolean { const t = this.segmento()?.tipo; return t === 'util' || t === 'es' || t === 'setup' || t === 'interrupcao'; }
  estadoUcp(): string {
    switch (this.segmento()?.tipo) {
      case 'util': return 'executa o programa';
      case 'espera': return 'espera (polling)';
      case 'es': return 'transfere a palavra';
      case 'interrupcao': return 'trata a interrupção';
      case 'roubo': return 'suspensa (barramento do DMA)';
      case 'setup': return 'programa o DMA';
      default: return '';
    }
  }
  dispAtivo(): boolean {
    const t = this.segmento()?.tipo;
    return t === 'espera' || (this.metodo() !== 'programada' && t === 'util');
  }
  palavras(): number {
    const ate = this.segmentos().slice(0, this.anim.posicao() + 1);
    if (this.metodo() === 'dma') return Math.floor(ate.filter(g => g.tipo === 'roubo').length / roubosPorPalavra(this.sim.dma()));
    return ate.filter(g => g.tipo === 'es').length;
  }
  ciclosAte(): number { return this.segmentos().slice(0, this.anim.posicao() + 1).reduce((s, g) => s + g.ciclos, 0); }
  ngOnDestroy(): void { this.anim.destruir(); }
}
