import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { OsPanelComponent } from 'src/app/ui/panel/panel.component';
import { ParalelismoService } from '../../services/paralelismo.service';

@Component({
  selector: 'app-lateral-paralelismo',
  standalone: true,
  imports: [FormsModule, OsPanelComponent],
  styleUrls: ['../../../../ui/styles/sim-config.css'],
  styles: [`
    .campo { display: flex; flex-direction: column; gap: 4px; font-size: 13px; color: var(--text-2); margin-bottom: 10px; }
    .erro { color: var(--err); font-size: 12px; margin: 6px 0 0; }
  `],
  template: `
    @if (sim.modo() !== 'exercicios') {
      <os-panel title="Experimento">
        <label class="campo">Escolha
          <select class="form-control" aria-label="Experimento" [ngModel]="sim.experimento()" (ngModelChange)="sim.experimento.set($event)">
            @for (e of sim.experimentos; track e.id) { <option [value]="e.id">{{ e.nome }}</option> }
          </select>
        </label>
      </os-panel>
      @switch (sim.experimento()) {
        @case ('emissao') {
          <os-panel title="Processador">
            <label class="campo">Largura de emissão (instruções por ciclo)
              <input class="form-control" type="number" min="1" max="8" aria-label="Largura de emissão" [ngModel]="sim.largura()" (ngModelChange)="sim.largura.set(sim.numero($event))" />
            </label>
            @if (sim.erroEmissao()) { <p class="erro" role="alert">{{ sim.erroEmissao() }}</p> }
          </os-panel>
        }
        @case ('corrida') {
          <os-panel title="Threads">
            <label class="campo">Quantidade de threads
              <select class="form-control" aria-label="Threads" [ngModel]="sim.threads()" (ngModelChange)="sim.threads.set(sim.numero($event))">
                <option [ngValue]="2">2</option>
                <option [ngValue]="3">3</option>
              </select>
            </label>
            <label class="campo">Proteção
              <select class="form-control" aria-label="Proteção" [ngModel]="sim.trava()" (ngModelChange)="sim.trava.set($event)">
                <option [ngValue]="false">Sem trava</option>
                <option [ngValue]="true">Com trava (lock)</option>
              </select>
            </label>
          </os-panel>
        }
        @case ('granularidade') {
          <os-panel title="Trabalho">
            <label class="campo">Trabalho total (ms)
              <input class="form-control" type="number" min="1" aria-label="Trabalho total" [ngModel]="sim.trabalho()" (ngModelChange)="sim.trabalho.set(sim.numero($event))" />
            </label>
            <label class="campo">Número de tarefas
              <input class="form-control" type="number" min="1" aria-label="Número de tarefas" [ngModel]="sim.tarefas()" (ngModelChange)="sim.tarefas.set(sim.numero($event))" />
            </label>
            <label class="campo">Núcleos
              <input class="form-control" type="number" min="1" aria-label="Núcleos" [ngModel]="sim.nucleos()" (ngModelChange)="sim.nucleos.set(sim.numero($event))" />
            </label>
            <label class="campo">Overhead por tarefa (ms)
              <input class="form-control" type="number" min="0" step="0.5" aria-label="Overhead por tarefa" [ngModel]="sim.overhead()" (ngModelChange)="sim.overhead.set(sim.numero($event))" />
            </label>
            @if (sim.erroGran()) { <p class="erro" role="alert">{{ sim.erroGran() }}</p> }
          </os-panel>
        }
      }
    }
    <os-panel title="Resumo" [collapsible]="true" [openInit]="sim.modo() === 'exercicios'">
      <p class="hint">Superescalar: o hardware decide em tempo de execução. VLIW: o compilador monta pacotes fixos. Sem trava, threads que alteram a mesma variável geram condição de corrida. Tarefas pequenas demais pagam muito overhead; grandes demais desbalanceiam a carga.</p>
    </os-panel>
  `,
})
export class LateralParalelismoComponent {
  constructor(public sim: ParalelismoService) {}
}
