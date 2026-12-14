import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { OsPanelComponent } from 'src/app/ui/panel/panel.component';
import { CacheService } from '../../services/cache.service';

@Component({
  selector: 'app-lateral-cache',
  standalone: true,
  imports: [FormsModule, OsPanelComponent],
  styleUrls: ['../../../../ui/styles/sim-config.css', '../../../logica/components/lateral-somadores/lateral-somadores.component.css'],
  template: `
    <div class="sim-config">
      @if (sim.modo() === 'simular') {
        <os-panel title="Exemplos">
          <select class="form-control" aria-label="Exemplo" [ngModel]="sim.exemplo()" (ngModelChange)="sim.carregarExemplo($event)">
            @if (!sim.exemplo()) { <option value="">(sua sequência)</option> }
            @for (e of sim.exemplos; track e.id) { <option [value]="e.id">{{ e.nome }}</option> }
          </select>
          @if (descricao(); as d) { <p class="hint">{{ d }}</p> }
        </os-panel>

        <os-panel title="Mapeamento">
          <div class="opcoes" role="group" aria-label="Mapeamento">
            <button type="button" class="op" [class.on]="sim.mapeamento() === 'direto'" (click)="sim.escolherMapeamento('direto')">
              <span class="n">Direto</span><span class="d">Cada bloco tem um único lugar. Rápido, mas com conflitos.</span>
            </button>
            <button type="button" class="op" [class.on]="sim.mapeamento() === 'conjunto'" (click)="sim.escolherMapeamento('conjunto')">
              <span class="n">Associativo por conjunto (2 vias)</span><span class="d">O bloco pode ficar em uma de 2 linhas do conjunto.</span>
            </button>
            <button type="button" class="op" [class.on]="sim.mapeamento() === 'associativo'" (click)="sim.escolherMapeamento('associativo')">
              <span class="n">Totalmente associativo</span><span class="d">O bloco pode ficar em qualquer linha. Melhor taxa de acerto.</span>
            </button>
          </div>
        </os-panel>

        <os-panel title="Cache">
          <label class="campo">Linhas
            <select class="form-control" [ngModel]="sim.config().linhas" (ngModelChange)="sim.alterarLinhas(+$event)" aria-label="Linhas">
              @for (n of linhas; track n) { <option [ngValue]="n">{{ n }}</option> }
            </select>
          </label>
          <label class="campo">Bytes por bloco
            <select class="form-control" [ngModel]="sim.config().blocoBytes" (ngModelChange)="sim.alterarConfig({ blocoBytes: +$event })" aria-label="Bytes por bloco">
              @for (n of blocos; track n) { <option [ngValue]="n">{{ n }}</option> }
            </select>
          </label>
          <label class="campo">Substituição
            <select class="form-control" [ngModel]="sim.config().politica" (ngModelChange)="sim.alterarConfig({ politica: $event })" aria-label="Política de substituição">
              <option value="LRU">LRU (menos usado recentemente)</option>
              <option value="FIFO">FIFO (primeiro a entrar)</option>
            </select>
          </label>
        </os-panel>

        <os-panel title="Tempos" [collapsible]="true" [openInit]="false">
          <label class="campo">Tempo de acerto (ciclos)
            <input class="form-control" type="number" min="1" [ngModel]="sim.tempoCache()" (ngModelChange)="sim.tempoCache.set(+$event || 1)" />
          </label>
          <label class="campo">Penalidade da falha (ciclos)
            <input class="form-control" type="number" min="0" [ngModel]="sim.penalidade()" (ngModelChange)="sim.penalidade.set(+$event || 0)" />
          </label>
        </os-panel>
      }
      <os-panel title="Sobre a cache" [collapsible]="true" [openInit]="sim.modo() === 'exercicios'">
        <p class="hint">O endereço é dividido em <b>tag | índice | offset</b>. O offset escolhe o byte dentro do bloco, o índice escolhe o conjunto e a tag diz de qual bloco da memória é a linha.</p>
        <p class="hint">Falhas: <b>compulsória</b> (primeiro acesso ao bloco), <b>capacidade</b> (a cache é pequena) e <b>conflito</b> (blocos disputam o mesmo conjunto).</p>
      </os-panel>
    </div>
  `,
  styles: ['.campo { display: flex; flex-direction: column; gap: 4px; font-size: 13px; color: var(--text-2); margin-bottom: 10px; }'],
})
export class LateralCacheComponent {
  constructor(public sim: CacheService) {}
  readonly linhas = [2, 4, 8, 16];
  readonly blocos = [1, 2, 4, 8, 16];
  descricao() { return this.sim.exemplos.find(e => e.id === this.sim.exemplo())?.descricao ?? ''; }
}
