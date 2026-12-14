import { Component } from '@angular/core';
import { OsSimShellComponent } from 'src/app/ui/sim-shell/sim-shell.component';
import { OsButtonGroupComponent } from 'src/app/ui/button-group/button-group.component';
import { ArquiteturasService } from '../../services/arquiteturas.service';
import { LateralArquiteturasComponent } from '../lateral-arquiteturas/lateral-arquiteturas.component';
import { AreaArquiteturasComponent } from '../area-arquiteturas/area-arquiteturas.component';

@Component({
  selector: 'app-home-arquiteturas',
  standalone: true,
  imports: [OsSimShellComponent, OsButtonGroupComponent, LateralArquiteturasComponent, AreaArquiteturasComponent],
  providers: [ArquiteturasService],
  template: `
    <os-sim-shell
      title="Arquiteturas de processador"
      subtitle="Pilha, acumulador, memória–memória, registrador–memória e registrador–registrador; RISC × CISC."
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
      <app-lateral-arquiteturas slot="config"></app-lateral-arquiteturas>
      <app-area-arquiteturas></app-area-arquiteturas>
    </os-sim-shell>
  `,
})
export class HomeArquiteturasComponent {
  constructor(public sim: ArquiteturasService) {}
}
