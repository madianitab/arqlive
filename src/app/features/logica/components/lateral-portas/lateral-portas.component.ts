import { Component, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { OsPanelComponent } from 'src/app/ui/panel/panel.component';
import { PORTAS } from '../../models/portas';
import { TEOREMAS } from '../../models/simplificar';
import { PortasService } from '../../services/portas.service';

@Component({
  selector: 'app-lateral-portas',
  standalone: true,
  imports: [FormsModule, OsPanelComponent],
  templateUrl: './lateral-portas.component.html',
  styleUrls: ['../../../../ui/styles/sim-config.css', './lateral-portas.component.css'],
})
export class LateralPortasComponent {
  constructor(public sim: PortasService) {}

  readonly portas = PORTAS;
  readonly grupos = ['Portas', 'Circuitos'];
  readonly gruposTeorema = [...new Set(TEOREMAS.map(t => t.grupo))];
  readonly nVariaveis = [1, 2, 3, 4];

  readonly erro = computed(() => { const r = this.sim.resultado(); return r.ok ? '' : r.erro; });

  exemplosDo(grupo: string) { return this.sim.exemplos.filter(e => e.grupo === grupo); }
  teoremasDo(grupo: string) { return TEOREMAS.filter(t => t.grupo === grupo); }
}
