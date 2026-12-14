import { Component } from '@angular/core';
import { OsSimShellComponent } from 'src/app/ui/sim-shell/sim-shell.component';
import { OsButtonGroupComponent } from 'src/app/ui/button-group/button-group.component';
import { CicloService } from '../../services/ciclo.service';
import { LateralBarramentoCicloComponent } from '../lateral-ciclo/lateral-ciclo.component';
import { AreaBarramentoCicloComponent } from '../area-ciclo/area-ciclo.component';

@Component({
  selector: 'app-home-barramento-ciclo',
  standalone: true,
  imports: [OsSimShellComponent, OsButtonGroupComponent, LateralBarramentoCicloComponent, AreaBarramentoCicloComponent],
  providers: [CicloService],
  template: `
    <os-sim-shell
      title="Endereço, dados e controle"
      subtitle="Leitura e escrita em memória ou E/S, sinal por sinal, ciclo a ciclo do clock."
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
      <app-lateral-barramento-ciclo slot="config"></app-lateral-barramento-ciclo>
      <app-area-barramento-ciclo></app-area-barramento-ciclo>
    </os-sim-shell>
  `,
})
export class HomeBarramentoCicloComponent {
  constructor(public sim: CicloService) {}
}
