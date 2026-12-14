import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnimacaoCicloComponent } from '../../../barramentos/components/animacao-ciclo/animacao-ciclo.component';
import { AnimacaoTiposComponent } from '../../../barramentos/components/animacao-tipos/animacao-tipos.component';
import { CicloService } from '../../../barramentos/services/ciclo.service';
import { TiposService } from '../../../barramentos/services/tipos.service';
import { AnimacaoPipelineComponent } from '../../../cpu/components/animacao-pipeline/animacao-pipeline.component';
import { PipelineService } from '../../../cpu/services/pipeline.service';
import { AnimacaoEsComponent } from '../../../es/components/animacao-es/animacao-es.component';
import { ESService } from '../../../es/services/es.service';
import { AnimacaoGpuComponent } from '../../../gpu/components/animacao-gpu/animacao-gpu.component';
import { GpuService } from '../../../gpu/services/gpu.service';
import { AnimacaoHierarquiaComponent } from '../../../hierarquia/components/animacao-hierarquia/animacao-hierarquia.component';
import { HierarquiaService } from '../../../hierarquia/services/hierarquia.service';
import { AnimacaoArquiteturasComponent } from '../../../arquiteturas/components/animacao-arquiteturas/animacao-arquiteturas.component';
import { ArquiteturasService } from '../../../arquiteturas/services/arquiteturas.service';
import { AnimacaoParalelismoComponent } from '../../../paralelismo/components/animacao-paralelismo/animacao-paralelismo.component';
import { ParalelismoService } from '../../../paralelismo/services/paralelismo.service';

const CASOS: [string, Type<unknown>, Type<unknown>][] = [
  ['pipeline', AnimacaoPipelineComponent, PipelineService],
  ['E/S', AnimacaoEsComponent, ESService],
  ['GPU', AnimacaoGpuComponent, GpuService],
  ['hierarquia', AnimacaoHierarquiaComponent, HierarquiaService],
  ['ciclo do barramento', AnimacaoCicloComponent, CicloService],
  ['arbitragem', AnimacaoTiposComponent, TiposService],
  ['arquiteturas', AnimacaoArquiteturasComponent, ArquiteturasService],
  ['paralelismo', AnimacaoParalelismoComponent, ParalelismoService],
];

describe('animações dos módulos', () => {
  for (const [nome, comp, servico] of CASOS) {
    it(`${nome}: renderiza, avança e volta sem erro`, () => {
      TestBed.configureTestingModule({ imports: [comp], providers: [servico] });
      const f = TestBed.createComponent(comp);
      f.detectChanges();
      const el = f.nativeElement as HTMLElement;
      expect(el.querySelector('os-sim-player')).withContext('barra de reprodução').not.toBeNull();
      const prox = el.querySelector('button[aria-label="Próximo passo"]') as HTMLButtonElement;
      prox.click(); f.detectChanges();
      prox.click(); f.detectChanges();
      (el.querySelector('button[aria-label="Passo anterior"]') as HTMLButtonElement).click();
      f.detectChanges();
      expect(el.textContent?.length).toBeGreaterThan(50);
      f.destroy();
    });
  }

  it('paralelismo: corrida e granularidade também renderizam', () => {
    TestBed.configureTestingModule({ imports: [AnimacaoParalelismoComponent], providers: [ParalelismoService] });
    const sim = TestBed.inject(ParalelismoService);
    const f = TestBed.createComponent(AnimacaoParalelismoComponent);
    sim.experimento.set('corrida'); f.detectChanges();
    expect((f.nativeElement as HTMLElement).textContent).toContain('contador');
    sim.experimento.set('granularidade'); f.detectChanges();
    expect((f.nativeElement as HTMLElement).textContent).toContain('Rodada');
    f.destroy();
  });
});
