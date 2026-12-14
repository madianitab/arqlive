import { Component, computed } from '@angular/core';
import { OsStatComponent } from 'src/app/ui/stat/stat.component';
import { QuizExerciciosComponent } from '../../../comum/components/quiz-exercicios/quiz-exercicios.component';
import { SEGMENTOS } from '../../models/combinacionais';
import { EXERCICIOS_COMBINACIONAIS } from '../../models/exercicios-combinacionais';
import { CombinacionaisService } from '../../services/combinacionais.service';
import { DesenhoCircuitoComponent } from '../desenho-circuito/desenho-circuito.component';

/** Retângulos dos 7 segmentos (viewBox 60×100). */
const FORMAS: Record<string, string> = {
  a: 'M10 6 H50 L45 12 H15 Z', b: 'M52 8 L52 46 L47 44 L47 14 Z', c: 'M52 54 L52 92 L47 86 L47 56 Z',
  d: 'M10 94 H50 L45 88 H15 Z', e: 'M8 54 L13 56 L13 86 L8 92 Z', f: 'M8 8 L13 14 L13 44 L8 46 Z', g: 'M11 50 L16 47 H44 L49 50 L44 53 H16 Z',
};

@Component({
  selector: 'app-area-combinacionais',
  standalone: true,
  imports: [OsStatComponent, DesenhoCircuitoComponent, QuizExerciciosComponent],
  templateUrl: './area-combinacionais.component.html',
  styleUrls: ['../../../../ui/styles/sim-viz.css', './area-combinacionais.component.css'],
})
export class AreaCombinacionaisComponent {
  constructor(public sim: CombinacionaisService) {}

  readonly perguntas = EXERCICIOS_COMBINACIONAIS;
  readonly segmentosForma = SEGMENTOS.map(s => ({ nome: s, d: FORMAS[s] }));
  readonly ehDisplay = computed(() => this.sim.tipo() === 'bcd7');
  readonly textoAcesas = computed(() => {
    const a = this.sim.acesas();
    return a.length ? a.join(', ') : 'nenhuma';
  });
  readonly entradasBinario = computed(() => this.sim.entradas().map(e => e.valor).join(''));
  /** Dados × seleção: nos MUX/DEMUX só as entradas de seleção escolhem a linha da tabela. */
  readonly saidasMuitas = computed(() => this.sim.saidas().length > 1);
}
