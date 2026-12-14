import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { OsPanelComponent } from 'src/app/ui/panel/panel.component';
import { ArquiteturasService } from '../../services/arquiteturas.service';

@Component({
  selector: 'app-lateral-arquiteturas',
  standalone: true,
  imports: [FormsModule, OsPanelComponent],
  styleUrls: ['../../../../ui/styles/sim-config.css'],
  styles: [`
    .campo { display: flex; flex-direction: column; gap: 4px; font-size: 13px; color: var(--text-2); margin-bottom: 10px; }
    .erro { color: var(--err); font-size: 12px; margin: 6px 0 0; }
    .mono { font-family: var(--f-mono); }
  `],
  template: `
    @if (sim.modo() !== 'exercicios') {
      <os-panel title="Expressão">
        <label class="campo">Exemplos
          <select class="form-control" aria-label="Exemplo" [ngModel]="''" (ngModelChange)="$event && sim.expressao.set($event)">
            <option value="">Escolher…</option>
            @for (e of sim.exemplos; track e) { <option [value]="e">{{ e }}</option> }
          </select>
        </label>
        <label class="campo">Atribuição
          <input class="form-control mono" type="text" spellcheck="false" aria-label="Atribuição" [ngModel]="sim.expressao()" (ngModelChange)="sim.expressao.set($event)" />
        </label>
        @if (sim.erro()) { <p class="erro" role="alert">{{ sim.erro() }}</p> }
        <p class="hint">Variáveis, <code>+</code>, <code>-</code>, <code>*</code> e parênteses. Todas as arquiteturas fazem a mesma conta; muda como acessam os dados.</p>
      </os-panel>
      <os-panel title="RISC × CISC">
        <label class="campo">Repetições da expressão
          <input class="form-control" type="number" min="1" aria-label="Repetições" [ngModel]="sim.repeticoes()" (ngModelChange)="sim.repeticoes.set(sim.numero('' + $event))" />
        </label>
        <label class="campo">CPI do CISC
          <input class="form-control" type="number" step="0.1" min="0.1" aria-label="CPI do CISC" [ngModel]="sim.cpiCisc()" (ngModelChange)="sim.cpiCisc.set(sim.numero('' + $event))" />
        </label>
        <label class="campo">CPI do RISC
          <input class="form-control" type="number" step="0.1" min="0.1" aria-label="CPI do RISC" [ngModel]="sim.cpiRisc()" (ngModelChange)="sim.cpiRisc.set(sim.numero('' + $event))" />
        </label>
        <label class="campo">Clock (MHz, igual nos dois)
          <input class="form-control" type="number" min="1" aria-label="Clock em MHz" [ngModel]="sim.clockMHz()" (ngModelChange)="sim.clockMHz.set(sim.numero('' + $event))" />
        </label>
        @if (sim.erroMaquinas()) { <p class="erro" role="alert">{{ sim.erroMaquinas() }}</p> }
      </os-panel>
    }
    <os-panel title="Resumo" [collapsible]="true" [openInit]="sim.modo() === 'exercicios'">
      <p class="hint"><b>CISC</b>: poucas instruções complexas, código compacto, CPI maior. <b>RISC</b>: mais instruções simples, CPI menor, pipeline eficiente. Tempo = instruções × CPI × tempo do ciclo.</p>
    </os-panel>
  `,
})
export class LateralArquiteturasComponent {
  constructor(public sim: ArquiteturasService) {}
}
