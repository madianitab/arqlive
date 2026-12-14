import { Component, OnDestroy, computed, effect, inject } from '@angular/core';
import { Animador } from '../../../comum/models/animador';
import { AnimacaoControlesComponent } from '../../../comum/components/animacao-controles/animacao-controles.component';
import { ESTAGIOS } from '../../models/pipeline';
import { PipelineService } from '../../services/pipeline.service';

@Component({
  selector: 'app-animacao-pipeline',
  standalone: true,
  imports: [AnimacaoControlesComponent],
  styleUrls: ['../../../../ui/styles/sim-viz.css', '../../../comum/styles/animacao.css'],
  template: `
    <div class="anim">
      @if (sim.erro()) {
        <p class="dica" role="alert">{{ sim.erro() }}</p>
      }
      @if (sim.resultado(); as r) {
        <app-animacao-controles [anim]="anim"></app-animacao-controles>
        <div class="anim-rotulo">Ciclo {{ anim.posicao() + 1 }} de {{ r.totalCiclos }}</div>
        <div class="anim-linha">
          @for (e of estagios; track e) {
            <div class="caixa" [class.ativa]="ocupante(e) !== null" [class.dim]="ocupante(e) === null">
              <div class="nome">{{ e }}</div>
              @let o = ocupante(e);
              <div class="valor">@if (o !== null) { <span class="chip" [style.--cor]="cor(o.indice)">{{ o.texto }}</span> } @else { — }</div>
            </div>
          }
        </div>
        @if (esperando().length) {
          <div class="faixa warn">Bolha: aguardando dado ({{ esperandoTexto() }})</div>
        }
        @if (descartadas().length) {
          <div class="faixa err">Descartadas pelo desvio ({{ descartadasTexto() }})</div>
        }
        <div class="efeito">Concluídas: {{ concluidas() }} de {{ r.linhas.length }}</div>
        <p class="dica">Cada instrução avança um estágio por ciclo. Com o pipeline cheio, uma instrução termina por ciclo; dependências e desvios criam bolhas.</p>
      }
    </div>
  `,
})
export class AnimacaoPipelineComponent implements OnDestroy {
  readonly sim = inject(PipelineService);
  readonly anim = new Animador(900);
  readonly estagios = ESTAGIOS;

  constructor() {
    effect(() => this.anim.definirTotal(this.sim.resultado()?.totalCiclos ?? 1), { allowSignalWrites: true });
  }

  private readonly linhas = computed(() => this.sim.resultado()?.linhas ?? []);
  ocupante(est: string): { texto: string; indice: number } | null {
    const c = this.anim.posicao();
    const i = this.linhas().findIndex(l => l.ciclos[c] === est);
    const l = this.linhas()[i];
    return l ? { texto: l.instrucao.texto, indice: i } : null;
  }
  readonly esperando = computed(() => this.linhas().filter(l => l.ciclos[this.anim.posicao()] === 'espera'));
  readonly descartadas = computed(() => this.linhas().filter(l => l.ciclos[this.anim.posicao()] === 'flush'));
  esperandoTexto(): string { return this.esperando().map(l => l.instrucao.texto).join('; '); }
  descartadasTexto(): string { return this.descartadas().map(l => l.instrucao.texto).join('; '); }
  readonly concluidas = computed(() => this.linhas().filter(l => l.ciclos.lastIndexOf('WB') !== -1 && l.ciclos.lastIndexOf('WB') <= this.anim.posicao()).length);
  cor(i: number): string { return `hsl(${(i * 57) % 360} 65% 50%)`; }
  ngOnDestroy(): void { this.anim.destruir(); }
}
