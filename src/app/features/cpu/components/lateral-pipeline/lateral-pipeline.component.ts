import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { OsPanelComponent } from 'src/app/ui/panel/panel.component';
import { PipelineService } from '../../services/pipeline.service';

@Component({
  selector: 'app-lateral-pipeline',
  standalone: true,
  imports: [FormsModule, OsPanelComponent],
  styleUrls: ['../../../../ui/styles/sim-config.css'],
  styles: [`
    .campo { display: flex; flex-direction: column; gap: 4px; font-size: 13px; color: var(--text-2); margin-bottom: 10px; }
    .prog { font-family: var(--f-mono); font-size: 13px; min-height: 150px; resize: vertical; }
    .erro { color: var(--err); font-size: 12px; margin: 6px 0 0; }
    .check { display: flex; align-items: center; gap: 8px; font-size: 13px; cursor: pointer; margin-bottom: 10px; }
  `],
  template: `
    <div class="sim-config">
      @if (sim.modo() !== 'exercicios') {
        <os-panel title="Exemplos">
          <select class="form-control" aria-label="Exemplo" [ngModel]="sim.exemplo()" (ngModelChange)="sim.carregarExemplo($event)">
            @if (!sim.exemplo()) { <option value="">(seu programa)</option> }
            @for (e of sim.exemplos; track e.id) { <option [value]="e.id">{{ e.nome }}</option> }
          </select>
          @if (descricao(); as d) { <p class="hint">{{ d }}</p> }
        </os-panel>

        <os-panel title="Programa">
          <textarea class="form-control prog" spellcheck="false" aria-label="Programa" [ngModel]="sim.programa()" (ngModelChange)="sim.definirPrograma($event)"></textarea>
          @if (sim.erro()) { <p class="erro" role="alert">{{ sim.erro() }}</p> }
          <p class="hint">Uma instrução por linha, na ordem em que executam: <code>ADD</code>, <code>SUB</code>, <code>AND</code>, <code>OR</code>, <code>ADDI</code>, <code>LW</code>, <code>SW</code>, <code>BEQ</code> (acrescente <code>tomado</code> se o desvio for tomado).</p>
        </os-panel>

        <os-panel title="Processador">
          <label class="check"><input type="checkbox" [ngModel]="sim.forwarding()" (ngModelChange)="sim.forwarding.set($event)" /> Forwarding (adiantamento)</label>
          <label class="campo">Desvios
            <select class="form-control" [ngModel]="sim.desvio()" (ngModelChange)="sim.desvio.set($event)" aria-label="Política de desvio">
              <option value="nao-tomado">Prever "não tomado" (flush se errar)</option>
              <option value="parar">Parar o pipeline até resolver</option>
            </select>
          </label>
        </os-panel>
      }
      <os-panel title="Estágios" [collapsible]="true" [openInit]="sim.modo() === 'exercicios'">
        <p class="hint"><b>IF</b> busca a instrução · <b>ID</b> decodifica e lê registradores · <b>EX</b> executa · <b>MEM</b> acessa a memória · <b>WB</b> escreve o resultado.</p>
        <p class="hint">O pipeline aumenta o <b>throughput</b> (instruções por tempo); o tempo de uma instrução sozinha não diminui.</p>
      </os-panel>
    </div>
  `,
})
export class LateralPipelineComponent {
  constructor(public sim: PipelineService) {}
  descricao() { return this.sim.exemplos.find(e => e.id === this.sim.exemplo())?.descricao ?? ''; }
}
