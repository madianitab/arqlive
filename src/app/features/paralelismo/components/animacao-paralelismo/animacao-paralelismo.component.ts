import { Component, OnDestroy, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Animador } from '../../../comum/models/animador';
import { AnimacaoControlesComponent } from '../../../comum/components/animacao-controles/animacao-controles.component';
import { Emissao } from '../../models/paralelismo';
import { ParalelismoService } from '../../services/paralelismo.service';

export interface TarefaGantt { indice: number; trabalho: number; overhead: number }

@Component({
  selector: 'app-animacao-paralelismo',
  standalone: true,
  imports: [FormsModule, AnimacaoControlesComponent],
  styleUrls: ['../../../../ui/styles/sim-viz.css', '../../../../ui/styles/sim-config.css', '../../../comum/styles/animacao.css'],
  styles: [`
    .nucleo { display: flex; align-items: center; gap: 8px; }
    .nucleo .trilha { display: flex; flex: 1; height: 26px; border: 1px solid var(--line); border-radius: 6px; overflow: hidden; background: var(--surface); }
    .trilha .t { height: 100%; display: flex; transition: width .3s; }
    .trilha .w { background: var(--ok); } .trilha .o { background: var(--warn); }
    .slots { display: flex; gap: 8px; flex-wrap: wrap; }
    .slots .caixa { min-width: 150px; }
  `],
  template: `
    <div class="anim">
      @switch (sim.experimento()) {
        @case ('emissao') {
          @if (sim.erroEmissao()) { <p class="dica" role="alert">{{ sim.erroEmissao() }}</p> }
          @if (emissaoAtual(); as e) {
            <div class="anim-topo">
              <select class="form-control" aria-label="Tipo de emissão" [ngModel]="modoEmissao()" (ngModelChange)="trocarEmissao($event)">
                @for (m of sim.emissoes; track m.id) { <option [value]="m.id">{{ m.nome }}</option> }
              </select>
            </div>
            <app-animacao-controles [anim]="anim"></app-animacao-controles>
            <div class="anim-rotulo">Ciclo {{ anim.posicao() + 1 }} de {{ e.res.total }}</div>
            <div class="slots">
              @for (x of linhaEmissao(); track $index) {
                <div class="caixa" [class.ativa]="x !== 'NOP' && x !== 'livre'" [class.dim]="x === 'NOP' || x === 'livre'"><div class="nome">Vaga {{ $index + 1 }}</div><div class="valor">{{ x }}</div></div>
              }
            </div>
            <div class="efeito">Emitidas até aqui: {{ emitidasAte() }} de {{ sim.programa.length }}</div>
            <p class="dica">As vagas são as unidades que trabalham em paralelo no mesmo ciclo. Uma instrução só é emitida quando as de que depende já terminaram.</p>
          }
        }
        @case ('corrida') {
          @if (sim.erroCorrida()) { <p class="dica" role="alert">{{ sim.erroCorrida() }}</p> }
          @if (sim.corrida(); as c) {
            <app-animacao-controles [anim]="anim"></app-animacao-controles>
            <div class="anim-linha">
              @for (t of threadsLista(); track t) {
                <div class="caixa" [class.ativa]="passoAtual()?.thread === t">
                  <div class="nome">Thread {{ t + 1 }}</div>
                  <div class="valor">registrador = {{ regs()[t] }}</div>
                  <div class="anim-rotulo">@if (passoAtual()?.thread === t) { {{ etapas[passoAtual()!.etapa] }} } @else { espera }</div>
                </div>
              }
              <div class="caixa ok"><div class="nome">contador (memória)</div><div class="valor">{{ contador() }}</div></div>
            </div>
            <div class="efeito">{{ passoAtual()?.passo ?? 'Início: contador = 0.' }}</div>
            <p class="dica">Esta é a intercalação que dá o menor resultado ({{ c.valores[0] }}). Cada thread lê, soma no registrador e grava; se as duas leem antes de gravar, uma atualização se perde.</p>
          }
        }
        @case ('granularidade') {
          @if (sim.erroGran()) { <p class="dica" role="alert">{{ sim.erroGran() }}</p> }
          @if (sim.gran(); as g) {
            @if (g.tarefasPorNucleo > 40) {
              <p class="dica">Há {{ g.tarefasPorNucleo }} tarefas por núcleo, demais para animar (máximo 40). Reduza o número de tarefas ou aumente os núcleos.</p>
            } @else {
              <app-animacao-controles [anim]="anim"></app-animacao-controles>
              <div class="anim-rotulo">Rodada {{ anim.posicao() + 1 }} de {{ g.tarefasPorNucleo }} · verde = trabalho, laranja = overhead</div>
              @for (n of nucleosLista(); track n) {
                <div class="nucleo">
                  <span class="anim-rotulo" style="width: 70px">Núcleo {{ n + 1 }}</span>
                  <div class="trilha">
                    @for (t of tarefasDoNucleo(n); track t.indice) {
                      <div class="t" [style.width.%]="largura(t)"><div class="w" [style.flex]="t.trabalho"></div><div class="o" [style.flex]="t.overhead"></div></div>
                    }
                  </div>
                </div>
              }
              @if (sim.nucleos() > 8) { <div class="faixa">Mostrando 8 dos {{ sim.nucleos() }} núcleos.</div> }
              <p class="dica">O núcleo mais carregado define o tempo total ({{ g.tempoParalelo.toFixed(1).replace('.', ',') }} ms). Cada tarefa paga overhead de {{ sim.overhead() }} ms.</p>
            }
          }
        }
      }
    </div>
  `,
})
export class AnimacaoParalelismoComponent implements OnDestroy {
  readonly sim = inject(ParalelismoService);
  readonly anim = new Animador(900);
  readonly modoEmissao = signal<Emissao>('em-ordem');
  readonly etapas = ['LOAD', 'ADD', 'STORE'];

  constructor() {
    effect(() => {
      switch (this.sim.experimento()) {
        case 'emissao': this.anim.definirTotal(this.emissaoAtual()?.res.total ?? 1); break;
        case 'corrida': this.anim.definirTotal((this.sim.corrida()?.exemplo.length ?? 0) + 1); break;
        case 'granularidade': this.anim.definirTotal(this.sim.gran()?.tarefasPorNucleo ?? 1); break;
      }
    }, { allowSignalWrites: true });
    effect(() => { this.sim.experimento(); this.anim.reiniciar(); }, { allowSignalWrites: true });
  }

  readonly emissaoAtual = computed(() => this.sim.emissao().find(e => e.id === this.modoEmissao()) ?? null);
  trocarEmissao(m: Emissao): void { this.modoEmissao.set(m); this.anim.reiniciar(); }
  linhaEmissao(): string[] {
    const l = [...(this.emissaoAtual()?.res.ciclos[this.anim.posicao()] ?? [])];
    while (l.length < this.sim.largura()) l.push('livre');
    return l;
  }
  emitidasAte(): number {
    const ciclos = this.emissaoAtual()?.res.ciclos ?? [];
    return ciclos.slice(0, this.anim.posicao() + 1).reduce((s, c) => s + c.filter(x => x !== 'NOP').length, 0);
  }

  threadsLista(): number[] { return Array.from({ length: this.sim.threads() }, (_, i) => i); }
  passoAtual() { const p = this.anim.posicao(); return p === 0 ? null : this.sim.corrida()?.exemplo[p - 1] ?? null; }
  regs(): number[] { return this.passoAtual()?.regs ?? new Array(this.sim.threads()).fill(0); }
  contador(): number { return this.passoAtual()?.contador ?? 0; }

  nucleosLista(): number[] { return Array.from({ length: Math.min(8, this.sim.nucleos()) }, (_, i) => i); }
  tarefasDoNucleo(n: number): TarefaGantt[] {
    const g = this.sim.gran();
    if (!g) return [];
    const total = this.sim.tarefas();
    const nuc = this.sim.nucleos();
    const out: TarefaGantt[] = [];
    for (let r = 0; r <= this.anim.posicao(); r++) {
      const idx = r * nuc + n;
      if (idx < total) out.push({ indice: idx, trabalho: this.sim.trabalho() / total, overhead: this.sim.overhead() });
    }
    return out;
  }
  largura(t: TarefaGantt): number {
    const g = this.sim.gran();
    if (!g) return 0;
    return ((t.trabalho + t.overhead) / g.tempoParalelo) * 100;
  }
  ngOnDestroy(): void { this.anim.destruir(); }
}
