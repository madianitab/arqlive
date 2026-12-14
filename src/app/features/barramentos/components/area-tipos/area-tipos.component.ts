import { AnimacaoTiposComponent } from '../animacao-tipos/animacao-tipos.component';
import { Component } from '@angular/core';
import { OsStatComponent } from 'src/app/ui/stat/stat.component';
import { QuizExerciciosComponent } from '../../../comum/components/quiz-exercicios/quiz-exercicios.component';
import { EXERCICIOS_TIPOS } from '../../models/exercicios-tipos';
import { TiposService } from '../../services/tipos.service';

@Component({
  selector: 'app-area-tipos',
  standalone: true,
  imports: [AnimacaoTiposComponent, OsStatComponent, QuizExerciciosComponent],
  templateUrl: './area-tipos.component.html',
  styleUrls: ['../../../../ui/styles/sim-viz.css', './area-tipos.component.css'],
})
export class AreaTiposComponent {
  constructor(public sim: TiposService) {}
  readonly perguntas = EXERCICIOS_TIPOS;
}
