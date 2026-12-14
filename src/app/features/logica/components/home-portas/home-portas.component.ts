import { Component } from '@angular/core';
import { OsSimShellComponent } from 'src/app/ui/sim-shell/sim-shell.component';
import { OsButtonGroupComponent } from 'src/app/ui/button-group/button-group.component';
import { PortasService } from '../../services/portas.service';
import { LateralPortasComponent } from '../lateral-portas/lateral-portas.component';
import { AreaPortasComponent } from '../area-portas/area-portas.component';

@Component({
  selector: 'app-home-portas',
  standalone: true,
  imports: [OsSimShellComponent, OsButtonGroupComponent, LateralPortasComponent, AreaPortasComponent],
  providers: [PortasService],
  template: `
    <os-sim-shell
      title="Portas lógicas"
      subtitle="Escreva uma expressão booleana e veja o circuito, a tabela-verdade e a versão simplificada."
    >
      <ng-container slot="actions">
        <os-button-group>
          <button class="osbg-btn" type="button" [class.primary]="sim.modo() === 'simular'" (click)="sim.definirModo('simular')">
            <i class="fa-solid fa-microchip"></i> Simulador
          </button>
          <button class="osbg-btn" type="button" [class.primary]="sim.modo() === 'exercicios'" (click)="sim.definirModo('exercicios')">
            <i class="fa-solid fa-pen-to-square"></i> Exercícios
          </button>
        </os-button-group>
      </ng-container>
      <app-lateral-portas slot="config"></app-lateral-portas>
      <app-area-portas></app-area-portas>
    </os-sim-shell>
  `,
})
export class HomePortasComponent {
  constructor(public sim: PortasService) {}
}
