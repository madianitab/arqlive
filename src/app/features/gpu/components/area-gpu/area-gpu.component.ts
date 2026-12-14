import { AnimacaoGpuComponent } from '../animacao-gpu/animacao-gpu.component';
import { Component } from '@angular/core';
import { OsStatComponent } from 'src/app/ui/stat/stat.component';
import { QuizExerciciosComponent } from '../../../comum/components/quiz-exercicios/quiz-exercicios.component';
import { EXERCICIOS_GPU } from '../../models/exercicios-gpu';
import { GpuService } from '../../services/gpu.service';

@Component({
  selector: 'app-area-gpu',
  standalone: true,
  imports: [AnimacaoGpuComponent, OsStatComponent, QuizExerciciosComponent],
  templateUrl: './area-gpu.component.html',
  styleUrls: ['../../../../ui/styles/sim-viz.css', './area-gpu.component.css'],
})
export class AreaGpuComponent {
  constructor(public sim: GpuService) {}
  readonly perguntas = EXERCICIOS_GPU;
  /** Threads de um bloco, agrupadas para o desenho. */
  doBloco(b: number) { return this.sim.lancamento()?.threads.filter(t => t.bloco === b) ?? []; }
  blocos() { return Array.from({ length: this.sim.lancamento()?.blocos ?? 0 }, (_, i) => i); }
  pct(x: number): string { return Math.round(x * 100) + '%'; }
  ns(n: number): string {
    if (n >= 1e6) return (n / 1e6).toFixed(2).replace('.', ',') + ' ms';
    if (n >= 1e3) return (n / 1e3).toFixed(1).replace('.', ',') + ' µs';
    return n.toFixed(0) + ' ns';
  }
  fator(x: number): string { return x.toFixed(1).replace('.', ',') + '×'; }
}
