import { AnimacaoHierarquiaComponent } from '../animacao-hierarquia/animacao-hierarquia.component';
import { Component } from '@angular/core';
import { OsStatComponent } from 'src/app/ui/stat/stat.component';
import { QuizExerciciosComponent } from '../../../comum/components/quiz-exercicios/quiz-exercicios.component';
import { EXERCICIOS_HIERARQUIA } from '../../models/exercicios-hierarquia';
import { GERACOES_DDR, larguraBandaMBs } from '../../models/hierarquia';
import { HierarquiaService } from '../../services/hierarquia.service';

@Component({
  selector: 'app-area-hierarquia',
  standalone: true,
  imports: [AnimacaoHierarquiaComponent, OsStatComponent, QuizExerciciosComponent],
  templateUrl: './area-hierarquia.component.html',
  styleUrls: ['../../../../ui/styles/sim-viz.css', './area-hierarquia.component.css'],
})
export class AreaHierarquiaComponent {
  constructor(public sim: HierarquiaService) {}
  readonly perguntas = EXERCICIOS_HIERARQUIA;
  readonly geracoes = GERACOES_DDR.map(g => ({ ...g, banda: larguraBandaMBs(g.mts) }));
  readonly tipos = [
    { nivel: 'Registradores', tecnologia: 'Flip-flops', capacidade: 'bytes', velocidade: 5 },
    { nivel: 'Cache', tecnologia: 'SRAM', capacidade: 'KiB a MiB', velocidade: 4 },
    { nivel: 'Memória principal', tecnologia: 'DRAM', capacidade: 'GiB', velocidade: 3 },
    { nivel: 'SSD / HD', tecnologia: 'Flash / magnético', capacidade: 'TiB', velocidade: 1 },
  ];
  pct(x: number): string { return (x * 100).toFixed(3).replace(/\.?0+$/, '').replace('.', ',') + '%'; }
  num(n: number, casas = 2): string { return n.toFixed(casas).replace(/\.?0+$/, '').replace('.', ','); }
  ns(n: number): string {
    if (n >= 1e6) return this.num(n / 1e6) + ' ms';
    if (n >= 1e3) return this.num(n / 1e3) + ' µs';
    return this.num(n) + ' ns';
  }
  barra(x: number): number { return Math.max(x * 100, x > 0 ? 1 : 0); }
  mbs(n: number): string { return n >= 1000 ? this.num(n / 1000) + ' GB/s' : n + ' MB/s'; }
}
