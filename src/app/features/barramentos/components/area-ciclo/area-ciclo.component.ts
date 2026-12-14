import { AnimacaoCicloComponent } from '../animacao-ciclo/animacao-ciclo.component';
import { Component } from '@angular/core';
import { OsStatComponent } from 'src/app/ui/stat/stat.component';
import { QuizExerciciosComponent } from '../../../comum/components/quiz-exercicios/quiz-exercicios.component';
import { EXERCICIOS_CICLO } from '../../models/exercicios-ciclo';
import { CicloService } from '../../services/ciclo.service';

@Component({
  selector: 'app-area-barramento-ciclo',
  standalone: true,
  imports: [AnimacaoCicloComponent, OsStatComponent, QuizExerciciosComponent],
  templateUrl: './area-ciclo.component.html',
  styleUrls: ['../../../../ui/styles/sim-viz.css', './area-ciclo.component.css'],
})
export class AreaBarramentoCicloComponent {
  constructor(public sim: CicloService) {}
  readonly perguntas = EXERCICIOS_CICLO;
  fmt(n: number): string { return n.toFixed(1).replace(/\.0$/, '').replace('.', ','); }
}
