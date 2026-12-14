import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { OsPanelComponent } from 'src/app/ui/panel/panel.component';
import { GpuService } from '../../services/gpu.service';

@Component({
  selector: 'app-lateral-gpu',
  standalone: true,
  imports: [FormsModule, OsPanelComponent],
  styleUrls: ['../../../../ui/styles/sim-config.css'],
  styles: [`
    .campo { display: flex; flex-direction: column; gap: 4px; font-size: 13px; color: var(--text-2); margin-bottom: 10px; }
    .erro { color: var(--err); font-size: 12px; margin: 6px 0 0; }
  `],
  template: `
    @if (sim.modo() !== 'exercicios') {
      <os-panel title="Kernel soma()">
        <label class="campo">Elementos do vetor (N)
          <input class="form-control" type="number" min="1" max="256" aria-label="Elementos" [ngModel]="sim.n()" (ngModelChange)="sim.n.set(sim.inteiro($event))" />
        </label>
        <label class="campo">Threads por bloco
          <input class="form-control" type="number" min="1" max="128" aria-label="Threads por bloco" [ngModel]="sim.tpb()" (ngModelChange)="sim.tpb.set(sim.inteiro($event))" />
        </label>
        @if (sim.erroKernel()) { <p class="erro" role="alert">{{ sim.erroKernel() }}</p> }
      </os-panel>
      <os-panel title="Divergência no warp">
        <label class="campo">Condição do if
          <select class="form-control" aria-label="Condição" [ngModel]="sim.condicao()" (ngModelChange)="sim.condicao.set($event)">
            <option value="todas">Todas as threads vão por A</option>
            <option value="par">Pares por A, ímpares por B</option>
            <option value="primeiras">As primeiras k vão por A</option>
          </select>
        </label>
        @if (sim.condicao() === 'primeiras') {
          <label class="campo">k (0 a 32)
            <input class="form-control" type="number" min="0" max="32" aria-label="k" [ngModel]="sim.limite()" (ngModelChange)="sim.limite.set(sim.inteiro($event))" />
          </label>
        }
      </os-panel>
      <os-panel title="CPU × GPU">
        <label class="campo">Elementos independentes
          <select class="form-control" aria-label="Elementos independentes" [ngModel]="sim.elementos()" (ngModelChange)="sim.elementos.set(+$event)">
            @for (n of opcoesN; track n) { <option [ngValue]="n">{{ n.toLocaleString('pt-BR') }}</option> }
          </select>
        </label>
        <label class="campo">Operações por elemento
          <input class="form-control" type="number" min="1" aria-label="Operações por elemento" [ngModel]="sim.ops()" (ngModelChange)="sim.ops.set(sim.inteiro($event))" />
        </label>
      </os-panel>
      <os-panel title="Escondendo a latência">
        <label class="campo">Ciclos de cálculo por warp
          <input class="form-control" type="number" min="1" aria-label="Ciclos de cálculo" [ngModel]="sim.calculo()" (ngModelChange)="sim.calculo.set(sim.inteiro($event))" />
        </label>
        <label class="campo">Ciclos de espera pela memória
          <input class="form-control" type="number" min="0" aria-label="Ciclos de espera" [ngModel]="sim.memoria()" (ngModelChange)="sim.memoria.set(sim.inteiro($event))" />
        </label>
        <label class="campo">Warps no multiprocessador
          <input class="form-control" type="number" min="1" max="64" aria-label="Warps" [ngModel]="sim.warps()" (ngModelChange)="sim.warps.set(sim.inteiro($event))" />
        </label>
        @if (sim.erroLatencia()) { <p class="erro" role="alert">{{ sim.erroLatencia() }}</p> }
      </os-panel>
    }
    <os-panel title="Hierarquia" [collapsible]="true" [openInit]="sim.modo() === 'exercicios'">
      <p class="hint"><b>Thread</b> executa o kernel sobre um dado. <b>Bloco</b> agrupa threads que cooperam. <b>Grid</b> reúne os blocos. <b>Warp</b> são 32 threads que executam a mesma instrução (SIMT).</p>
    </os-panel>
  `,
})
export class LateralGpuComponent {
  constructor(public sim: GpuService) {}
  readonly opcoesN = [5, 1000, 100_000, 10_000_000, 100_000_000];
}
