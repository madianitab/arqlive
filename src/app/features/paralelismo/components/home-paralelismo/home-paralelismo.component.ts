import { Component } from '@angular/core';
import { OsSimShellComponent } from 'src/app/ui/sim-shell/sim-shell.component';
import { OsButtonGroupComponent } from 'src/app/ui/button-group/button-group.component';
import { ParalelismoService } from '../../services/paralelismo.service';
import { LateralParalelismoComponent } from '../lateral-paralelismo/lateral-paralelismo.component';
import { AreaParalelismoComponent } from '../area-paralelismo/area-paralelismo.component';

@Component({
  selector: 'app-home-paralelismo',
  standalone: true,
  imports: [OsSimShellComponent, OsButtonGroupComponent, LateralParalelismoComponent, AreaParalelismoComponent],
  providers: [ParalelismoService],
  template: `
    <os-sim-shell
      title="Paralelismo avançado"
      subtitle="Superescalar × VLIW, condição de corrida e granularidade das tarefas."
    >
      <ng-container slot="actions">
        <os-button-group>
          <button class="osbg-btn" type="button" [class.primary]="sim.modo() === 'simular'" (click)="sim.definirModo('simular')">
            <i class="fa-solid fa-bars-progress"></i> Simulador
          </button>
          <button class="osbg-btn" type="button" [class.primary]="sim.modo() === 'animacao'" (click)="sim.definirModo('animacao')">
            <i class="fa-solid fa-play"></i> Animação
          </button>
          <button class="osbg-btn" type="button" [class.primary]="sim.modo() === 'exercicios'" (click)="sim.definirModo('exercicios')">
            <i class="fa-solid fa-pen-to-square"></i> Exercícios
          </button>
        </os-button-group>
      </ng-container>
      <app-lateral-paralelismo slot="config"></app-lateral-paralelismo>
      <app-area-paralelismo></app-area-paralelismo>
    </os-sim-shell>
  `,
})
export class HomeParalelismoComponent {
  constructor(public sim: ParalelismoService) {}
}
