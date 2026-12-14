import { Component, computed, input, output } from '@angular/core';
import { Bit, Circuito, GEO, TipoPorta, caminhoPorta, layoutCircuito } from '../../models/portas';

interface ItemEntrada { id: number; nome: string; x: number; y: number; valor: Bit; constante: boolean }
interface ItemPorta { id: number; tipo: TipoPorta; x: number; y: number; h: number; caminho: string; bolhaX: number | null; valor: Bit; rotulo: string }
interface Fio { d: string; valor: Bit }

const ROTULOS: Record<TipoPorta, string> = { AND: 'E', OR: 'OU', NOT: '', NAND: 'NE', NOR: 'NOU', XOR: 'XOU', XNOR: 'XNOU' };

/**
 * Desenha um circuito lógico em SVG: entradas (clicáveis), portas, fios e a lâmpada de saída.
 * Fios e portas acendem (cor de destaque) quando o valor é 1.
 */
@Component({
  selector: 'app-desenho-circuito',
  standalone: true,
  templateUrl: './desenho-circuito.component.html',
  styleUrls: ['./desenho-circuito.component.css'],
})
export class DesenhoCircuitoComponent {
  readonly circuito = input.required<Circuito>();
  /** Valor de cada nó (mesmo índice de `circuito().nos`). */
  readonly valores = input.required<Bit[]>();
  readonly interativo = input(true);
  readonly rotuloSaida = input('S');
  readonly alternar = output<string>();

  readonly desenho = computed(() => {
    const c = this.circuito();
    const v = this.valores();
    const { pos, largura, altura } = layoutCircuito(c);
    const entradas: ItemEntrada[] = [];
    const portas: ItemPorta[] = [];
    const fios: Fio[] = [];

    for (const n of c.nos) {
      const p = pos[n.id];
      const valor = (v[n.id] ?? 0) as Bit;
      if (n.tipo === 'entrada' || n.tipo === 'constante') {
        entradas.push({ id: n.id, nome: n.tipo === 'entrada' ? n.nome : '', x: p.x, y: p.y, valor, constante: n.tipo === 'constante' });
        continue;
      }
      const invertida = n.tipo === 'NAND' || n.tipo === 'NOR' || n.tipo === 'XNOR';
      portas.push({
        id: n.id, tipo: n.tipo, x: p.x, y: p.y, h: p.h, valor,
        caminho: caminhoPorta(n.tipo, p.h),
        bolhaX: n.tipo === 'NOT' ? GEO.wPorta - 12 + 5 : invertida ? GEO.wPorta + 5 : null,
        rotulo: ROTULOS[n.tipo],
      });
      n.de.forEach((d, k) => {
        const o = pos[d];
        const sx = o.saidaX, sy = o.y + o.h / 2, tx = p.x, ty = p.entradasY[k];
        const meio = tx - 16 > sx + 4 ? tx - 16 : (sx + tx) / 2;
        fios.push({ d: `M${sx} ${sy} H${meio} V${ty} H${tx}`, valor: (v[d] ?? 0) as Bit });
      });
    }
    const s = pos[c.saida];
    const sy = s.y + s.h / 2;
    const lampada = { x: s.saidaX + 34, y: sy, valor: (v[c.saida] ?? 0) as Bit };
    fios.push({ d: `M${s.saidaX} ${sy} H${lampada.x - 11}`, valor: lampada.valor });
    fios.sort((a, b) => a.valor - b.valor);   // os fios acesos ficam por cima
    return { entradas, portas, fios, lampada, largura: largura + 40, altura: Math.max(altura, 90) };
  });

  tecla(e: Event, nome: string): void {
    e.preventDefault();
    this.alternar.emit(nome);
  }
}
