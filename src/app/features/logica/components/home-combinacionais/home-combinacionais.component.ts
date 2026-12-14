import { Component } from '@angular/core';
import { OsSimShellComponent } from 'src/app/ui/sim-shell/sim-shell.component';
import { OsButtonGroupComponent } from 'src/app/ui/button-group/button-group.component';
import { CombinacionaisService } from '../../services/combinacionais.service';
import { LateralCombinacionaisComponent } from '../lateral-combinacionais/lateral-combinacionais.component';
import { AreaCombinacionaisComponent } from '../area-combinacionais/area-combinacionais.component';

@Component({
  selector: 'app-home-combinacionais',
  standalone: true,
  imports: [OsSimShellComponent, OsButtonGroupComponent, LateralCombinacionaisComponent, AreaCombinacionaisComponent],
  providers: [CombinacionaisService],
  template: `
    <os-sim-shell
      title="Circuitos combinacionais"
      subtitle="Multiplexador, demultiplexador, decodificador e display de 7 segmentos: mude as entradas e veja as saídas."
    >
      <ng-container slot="actions">
        <os-button-group>
          <button class="osbg-btn" type="button" [class.primary]="sim.modo() === 'simular'" (click)="sim.definirModo('simular')">
            <i class="fa-solid fa-code-branch"></i> Simulador
          </button>
          <button class="osbg-btn" type="button" [class.primary]="sim.modo() === 'exercicios'" (click)="sim.definirModo('exercicios')">
            <i class="fa-solid fa-pen-to-square"></i> Exercícios
          </button>
        </os-button-group>
      </ng-container>
      <app-lateral-combinacionais slot="config"></app-lateral-combinacionais>
      <app-area-combinacionais></app-area-combinacionais>
    </os-sim-shell>
  `,
})
export class HomeCombinacionaisComponent {
  constructor(public sim: CombinacionaisService) {}
}
