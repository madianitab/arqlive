import { Component, OnDestroy, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Animador } from '../../../comum/models/animador';
import { AnimacaoControlesComponent } from '../../../comum/components/animacao-controles/animacao-controles.component';
import { ARQUITETURAS, Arquitetura, EstadoMaquina, executar, nomesDaAtribuicao, traduzir, valoresIniciais } from '../../models/arquiteturas';
import { ArquiteturasService } from '../../services/arquiteturas.service';

@Component({
  selector: 'app-animacao-arquiteturas',
  standalone: true,
  imports: [FormsModule, AnimacaoControlesComponent],
  styleUrls: ['../../../../ui/styles/sim-viz.css', '../../../../ui/styles/sim-config.css', '../../../comum/styles/animacao.css'],
  template: `
    <div class="anim">
      @if (sim.erro()) {
        <p class="dica" role="alert">{{ sim.erro() }}</p>
      } @else if (estados().length) {
        <div class="anim-topo">
          <select class="form-control" aria-label="Arquitetura" [ngModel]="arq()" (ngModelChange)="trocar($event)">
            @for (a of arquiteturas; track a.id) { <option [value]="a.id">{{ a.nome }}</option> }
          </select>
          <span class="anim-rotulo">{{ sim.expressao() }}</span>
        </div>
        <app-animacao-controles [anim]="anim"></app-animacao-controles>
        <div class="anim-linha">
          <div class="anim-col">
            <div class="anim-rotulo">Programa</div>
            <ol class="lista-prog">
              @for (i of programa(); track $index) {
                <li [class.feita]="$index + 1 < anim.posicao()" [class.atual]="$index + 1 === anim.posicao()">{{ i }}</li>
              }
            </ol>
          </div>
          <div class="anim-col">
            <div class="anim-rotulo">Memória</div>
            <div class="celulas">
              @for (n of nomesMem(); track n) {
                <div class="celula" [class.ativa]="mudou(n)"><span>{{ n }}</span><b>{{ atual().mem[n] }}</b></div>
              }
            </div>
          </div>
          @if (arq() === 'pilha') {
            <div class="anim-col">
              <div class="anim-rotulo">Pilha (topo em cima)</div>
              <div class="pilha">
                @for (v of atual().pilha; track $index) { <div class="caixa ativa"><div class="valor">{{ v }}</div></div> }
              </div>
            </div>
          }
          @if (arq() === 'acumulador') {
            <div class="anim-col">
              <div class="anim-rotulo">Acumulador</div>
              <div class="caixa" [class.ativa]="atual().acumulador !== null"><div class="valor">{{ atual().acumulador ?? '—' }}</div></div>
            </div>
          }
          @if (arq() === 'registrador-memoria' || arq() === 'registrador-registrador') {
            <div class="anim-col">
              <div class="anim-rotulo">Registradores</div>
              <div class="celulas">
                @for (r of nomesRegs(); track r) {
                  <div class="celula" [class.ativa]="mudouReg(r)"><span>{{ r }}</span><b>{{ atual().regs[r] }}</b></div>
                }
              </div>
            </div>
          }
        </div>
        <div class="efeito">{{ atual().efeito }}</div>
        <p class="dica">Valores usados: {{ valoresTexto() }}. O resultado final é o mesmo nas cinco arquiteturas; muda o caminho dos dados.</p>
      }
    </div>
  `,
})
export class AnimacaoArquiteturasComponent implements OnDestroy {
  readonly sim = inject(ArquiteturasService);
  readonly anim = new Animador(1000);
  readonly arquiteturas = ARQUITETURAS;
  readonly arq = signal<Arquitetura>('pilha');

  private readonly calculo = computed<{ estados: EstadoMaquina[]; programa: string[] }>(() => {
    const a = this.sim.lido().atribuicao;
    if (!a) return { estados: [], programa: [] };
    const prog = traduzir(a, this.arq());
    return { estados: executar(prog, valoresIniciais(nomesDaAtribuicao(a))), programa: prog.instrucoes.map(i => i.texto) };
  });
  readonly estados = computed(() => this.calculo().estados);
  readonly programa = computed(() => this.calculo().programa);
  readonly atual = computed(() => this.estados()[this.anim.posicao()] as EstadoMaquina);
  private readonly anterior = computed(() => this.estados()[Math.max(0, this.anim.posicao() - 1)] as EstadoMaquina);

  constructor() {
    effect(() => this.anim.definirTotal(this.estados().length || 1), { allowSignalWrites: true });
  }

  trocar(a: Arquitetura): void { this.arq.set(a); this.anim.reiniciar(); }
  nomesMem(): string[] { return Object.keys(this.estados()[this.estados().length - 1]?.mem ?? {}).sort(); }
  nomesRegs(): string[] { return Object.keys(this.estados()[this.estados().length - 1]?.regs ?? {}).sort(); }
  mudou(n: string): boolean { return this.anim.posicao() > 0 && this.atual().mem[n] !== this.anterior().mem[n]; }
  mudouReg(n: string): boolean { return this.anim.posicao() > 0 && this.atual().regs[n] !== this.anterior().regs[n]; }
  valoresTexto(): string { const m = this.estados()[0]?.mem ?? {}; return Object.keys(m).sort().map(k => `${k} = ${m[k]}`).join(', '); }
  ngOnDestroy(): void { this.anim.destruir(); }
}
