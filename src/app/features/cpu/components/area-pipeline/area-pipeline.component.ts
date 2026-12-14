import { AnimacaoPipelineComponent } from '../animacao-pipeline/animacao-pipeline.component';
import { Component, computed } from '@angular/core';
import { OsStatComponent } from 'src/app/ui/stat/stat.component';
import { QuizExerciciosComponent } from '../../../comum/components/quiz-exercicios/quiz-exercicios.component';
import { EXERCICIOS_PIPELINE } from '../../models/exercicios-pipeline';
import { PipelineService } from '../../services/pipeline.service';

@Component({
  selector: 'app-area-pipeline',
  standalone: true,
  imports: [AnimacaoPipelineComponent, OsStatComponent, QuizExerciciosComponent],
  templateUrl: './area-pipeline.component.html',
  styleUrls: ['../../../../ui/styles/sim-viz.css', '../../../../ui/styles/sim-config.css', './area-pipeline.component.css'],
})
export class AreaPipelineComponent {
  constructor(public sim: PipelineService) {}

  readonly perguntas = EXERCICIOS_PIPELINE;
  readonly cpi = computed(() => (this.sim.resultado()?.cpi ?? 0).toFixed(2).replace('.', ','));
  readonly ganho = computed(() => (this.sim.resultado()?.ganho ?? 0).toFixed(2).replace('.', ','));
  readonly ganhoFormula = computed(() => this.sim.ganhoFormula().toFixed(2).replace('.', ','));
  rotulo(c: string | undefined): string { return c === 'espera' ? '•' : c === 'flush' ? '✕' : c ?? ''; }
  fmt(n: number): string { return n.toFixed(1).replace('.', ','); }
  numero(texto: string, min: number): number { const n = Math.floor(Number(texto)); return Number.isFinite(n) && n >= min ? n : min; }
}
