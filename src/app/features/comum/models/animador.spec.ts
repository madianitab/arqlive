import { fakeAsync, tick } from '@angular/core/testing';
import { Animador } from './animador';

describe('Animador', () => {
  it('limita a posição ao total', () => {
    const a = new Animador();
    a.definirTotal(5);
    a.ir(99); expect(a.posicao()).toBe(4);
    a.ir(-3); expect(a.posicao()).toBe(0);
    a.definirTotal(3); a.ir(2); a.definirTotal(2); expect(a.posicao()).toBe(1);
  });

  it('passo manual pausa a reprodução', () => {
    const a = new Animador();
    a.definirTotal(4);
    a.passo(1); a.passo(1); a.passo(-1);
    expect(a.posicao()).toBe(1);
    expect(a.tocando()).toBeFalse();
  });

  it('toca até o fim e para sozinho', fakeAsync(() => {
    const a = new Animador(100);
    a.definirTotal(3);
    a.tocar();
    expect(a.tocando()).toBeTrue();
    tick(100); expect(a.posicao()).toBe(1);
    tick(100); expect(a.posicao()).toBe(2);
    expect(a.tocando()).toBeFalse();
    a.destruir();
  }));

  it('tocar no fim recomeça e a velocidade muda o intervalo', fakeAsync(() => {
    const a = new Animador(100);
    a.definirTotal(3);
    a.ir(2);
    a.tocar();
    expect(a.posicao()).toBe(0);
    a.mudarVelocidade(2);
    tick(50); expect(a.posicao()).toBe(1);
    a.pausar();
    a.destruir();
  }));

  it('um passo só não toca', () => {
    const a = new Animador();
    a.definirTotal(1); a.tocar();
    expect(a.tocando()).toBeFalse();
  });

  it('reiniciar volta ao começo', () => {
    const a = new Animador();
    a.definirTotal(4); a.ir(3); a.reiniciar();
    expect(a.posicao()).toBe(0);
  });
});
