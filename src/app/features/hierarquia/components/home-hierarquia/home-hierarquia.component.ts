import { Component } from '@angular/core';
import { OsSimShellComponent } from 'src/app/ui/sim-shell/sim-shell.component';
import { OsButtonGroupComponent } from 'src/app/ui/button-group/button-group.component';
import { HierarquiaService } from '../../services/hierarquia.service';
import { LateralHierarquiaComponent } from '../lateral-hierarquia/lateral-hierarquia.component';
import { AreaHierarquiaComponent } from '../area-hierarquia/area-hierarquia.component';

@Component({
  selector: 'app-home-hierarquia',
  standalone: true,
  imports: [OsSimShellComponent, OsButtonGroupComponent, LateralHierarquiaComponent, AreaHierarquiaComponent],
  providers: [HierarquiaService],
  template: `
    <os-sim-shell
      title="Hierarquia de memória"
      subtitle="Capacidade e endereçamento, tempo de transferência, tempo médio em vários níveis e largura de banda da DDR."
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
      <app-lateral-hierarquia slot="config"></app-lateral-hierarquia>
      <app-area-hierarquia></app-area-hierarquia>
    </os-sim-shell>
  `,
})
export class HomeHierarquiaComponent {
  constructor(public sim: HierarquiaService) {}
}
