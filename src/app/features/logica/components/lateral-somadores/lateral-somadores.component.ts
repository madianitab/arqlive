import { Component } from '@angular/core';
import { OsPanelComponent } from 'src/app/ui/panel/panel.component';
import { SOMADORES } from '../../models/somadores';
import { SomadoresService } from '../../services/somadores.service';

@Component({
  selector: 'app-lateral-somadores',
  standalone: true,
  imports: [OsPanelComponent],
  styleUrls: ['../../../../ui/styles/sim-config.css', './lateral-somadores.component.css'],
  template: `
    <div class="sim-config">
      <os-panel title="Somador">
        <div class="opcoes" role="group" aria-label="Tipo de somador">
          @for (s of somadores; track s.tipo) {
            <button type="button" class="op" [class.on]="sim.tipo() === s.tipo" (click)="sim.definirTipo(s.tipo)">
              <span class="n">{{ s.nome }}</span>
              <span class="d">{{ s.descricao }}</span>
            </button>
          }
        </div>
      </os-panel>

      @if (sim.largura() > 1) {
        <os-panel title="Exemplos">
          <p class="hint">Clique para colocar os valores em A e B.</p>
          <div class="ex">
            @for (e of exemplos; track e.nome) {
              <button type="button" class="chip" (click)="sim.definirValores(e.a, e.b)">{{ e.nome }}</button>
            }
          </div>
        </os-panel>
      }

      <os-panel title="Como funciona" [collapsible]="true" [openInit]="false">
        <p class="hint">Meio somador: <code>S = A ⊕ B</code> e <code>Cout = A · B</code>.</p>
        <p class="hint">Somador completo: <code>S = A ⊕ B ⊕ Cin</code> e <code>Cout = A · B + Cin · (A ⊕ B)</code>.</p>
        <p class="hint">No somador de vários bits, o <code>Cout</code> de cada coluna vira o <code>Cin</code> da próxima: é o vai-um em cascata (ripple-carry).</p>
      </os-panel>
    </div>
  `,
})
export class LateralSomadoresComponent {
  constructor(public sim: SomadoresService) {}
  readonly somadores = SOMADORES;
  readonly exemplos = [
    { nome: '5 + 3', a: 5, b: 3 }, { nome: '7 + 1 (vai-um em cascata)', a: 7, b: 1 },
    { nome: '9 + 9', a: 9, b: 9 }, { nome: '15 + 1 (estouro)', a: 15, b: 1 }, { nome: '2 + 1', a: 2, b: 1 },
  ];
}
