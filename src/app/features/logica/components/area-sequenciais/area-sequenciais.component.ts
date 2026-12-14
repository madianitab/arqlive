import { Component, computed } from '@angular/core';
import { OsStatComponent } from 'src/app/ui/stat/stat.component';
import { QuizExerciciosComponent } from '../../../comum/components/quiz-exercicios/quiz-exercicios.component';
import { EXERCICIOS_SEQUENCIAIS } from '../../models/exercicios-sequenciais';
import { arestas, transicoes } from '../../models/sequenciais';
import { SequenciaisService } from '../../services/sequenciais.service';

const R = 30;

@Component({
  selector: 'app-area-sequenciais',
  standalone: true,
  imports: [OsStatComponent, QuizExerciciosComponent],
  templateUrl: './area-sequenciais.component.html',
  styleUrls: ['../../../../ui/styles/sim-viz.css', './area-sequenciais.component.css'],
})
export class AreaSequenciaisComponent {
  constructor(public sim: SequenciaisService) {}

  readonly perguntas = EXERCICIOS_SEQUENCIAIS;
  readonly semEntrada = computed(() => !this.sim.maquina().entrada);
  readonly muitasOpcoes = computed(() => (this.sim.maquina().entrada?.opcoes.length ?? 0) > 6);
  /** O diagrama de estados só é desenhado para até 8 estados. */
  readonly temDiagrama = computed(() => this.sim.maquina().estados.length <= 8);

  /** Estados numa circunferência, com as setas (curvas) entre eles. */
  readonly diagrama = computed(() => {
    const m = this.sim.maquina();
    const n = m.estados.length;
    const W = 520, H = n <= 3 ? 290 : 400;
    const cx = W / 2, cy = H / 2, raio = n === 2 ? 150 : n === 3 ? 100 : 118;
    const pos = m.estados.map((nome, i) => {
      const ang = n === 2 ? (i === 0 ? Math.PI : 0) : -Math.PI / 2 + (2 * Math.PI * i) / n;
      return { nome, x: n === 1 ? cx : cx + (n === 2 ? (i === 0 ? -raio : raio) : raio * 1.45 * Math.cos(ang)), y: n === 2 ? cy : cy + raio * Math.sin(ang), ang };
    });
    const atual = this.sim.estado();
    const prox = this.sim.proximoEstado();
    const setas = arestas(m).map(a => {
      const p = pos[a.de], q = pos[a.para];
      const ativa = a.de === atual && a.para === prox;
      if (a.de === a.para) {
        // laço: pequeno arco para fora do círculo
        const dx = Math.cos(p.ang), dy = Math.sin(p.ang);
        const bx = p.x + dx * R, by = p.y + dy * R;
        const px = -dy, py = dx;
        const d = `M${bx - px * 9} ${by - py * 9} C${bx + dx * 34 - px * 22} ${by + dy * 34 - py * 22} ${bx + dx * 34 + px * 22} ${by + dy * 34 + py * 22} ${bx + px * 9} ${by + py * 9}`;
        return { d, lx: bx + dx * 40, ly: by + dy * 40 + 4, rotulo: a.rotulo, ativa };
      }
      const vx = q.x - p.x, vy = q.y - p.y, len = Math.hypot(vx, vy);
      const ux = vx / len, uy = vy / len, nx = -uy, ny = ux;
      const off = 18;
      const sx = p.x + ux * R + nx * 7, sy = p.y + uy * R + ny * 7;
      const ex = q.x - ux * (R + 6) + nx * 7, ey = q.y - uy * (R + 6) + ny * 7;
      const mx = (sx + ex) / 2 + nx * off, my = (sy + ey) / 2 + ny * off;
      return { d: `M${sx} ${sy} Q${mx} ${my} ${ex} ${ey}`, lx: mx + nx * 8, ly: my + ny * 8 + 4, rotulo: a.rotulo, ativa };
    });
    return { W, H, pos, setas, atual, prox, R };
  });

  readonly tabela = computed(() => {
    const m = this.sim.maquina();
    return transicoes(m).map(t => ({
      de: m.estados[t.de], entrada: m.entrada ? m.entrada.opcoes[t.entrada] : '', para: m.estados[t.para],
      atual: t.de === this.sim.estado() && (!m.entrada || t.entrada === this.sim.entradaSel()),
    }));
  });

  onSelecionar(ev: Event) { this.sim.escolherEntrada(Number((ev.target as HTMLSelectElement).value)); }
}
