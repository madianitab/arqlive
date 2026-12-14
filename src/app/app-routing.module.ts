import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LandingComponent } from './pages/landing/landing.component';
import { SimulacoesComponent } from './pages/simulacoes/simulacoes.component';
import { BrandkitComponent } from './pages/brandkit/brandkit.component';
import { ExecutorAssemblyComponent } from './features/assembly/executor/components/executor-assembly/executor-assembly.component';
import { ExerciciosAssemblyComponent } from './features/assembly/exercicios/components/exercicios-assembly/exercicios-assembly.component';
import { TradutorCComponent } from './features/assembly/tradutor/components/tradutor-c/tradutor-c.component';
import { HomeCicloComponent } from './features/assembly/ciclo/components/home-ciclo/home-ciclo.component';
import { HomeSomadoresComponent } from './features/logica/components/home-somadores/home-somadores.component';
import { HomeCombinacionaisComponent } from './features/logica/components/home-combinacionais/home-combinacionais.component';
import { HomeSequenciaisComponent } from './features/logica/components/home-sequenciais/home-sequenciais.component';
import { HomeCacheComponent } from './features/memoria/components/home-cache/home-cache.component';
import { HomeParalelismoComponent } from './features/paralelismo/components/home-paralelismo/home-paralelismo.component';
import { HomeArquiteturasComponent } from './features/arquiteturas/components/home-arquiteturas/home-arquiteturas.component';
import { HomeTiposComponent } from './features/barramentos/components/home-tipos/home-tipos.component';
import { HomeBarramentoCicloComponent } from './features/barramentos/components/home-ciclo/home-ciclo.component';
import { HomeHierarquiaComponent } from './features/hierarquia/components/home-hierarquia/home-hierarquia.component';
import { HomeGpuComponent } from './features/gpu/components/home-gpu/home-gpu.component';
import { HomeESComponent } from './features/es/components/home-es/home-es.component';
import { HomePipelineComponent } from './features/cpu/components/home-pipeline/home-pipeline.component';
import { HomePortasComponent } from './features/logica/components/home-portas/home-portas.component';
import { HomeAssemblyComponent } from './features/assembly/simulador/components/home-assembly/home-assembly.component';

const routes: Routes = [
  { path: '', component: LandingComponent, pathMatch: 'full' },
  { path: 'simulacoes', component: SimulacoesComponent },
  { path: 'brandkit', component: BrandkitComponent },

  // Lógica digital
  { path: 'logica/portas', component: HomePortasComponent },
  { path: 'barramentos/ciclo', component: HomeBarramentoCicloComponent },
  { path: 'barramentos/tipos', component: HomeTiposComponent },
  { path: 'cpu/arquiteturas', component: HomeArquiteturasComponent },
  { path: 'cpu/paralelismo', component: HomeParalelismoComponent },
  { path: 'memoria/hierarquia', component: HomeHierarquiaComponent },
  { path: 'cpu/gpu', component: HomeGpuComponent },
  { path: 'barramentos/es', component: HomeESComponent },
  { path: 'cpu/pipeline', component: HomePipelineComponent },
  { path: 'memoria/cache', component: HomeCacheComponent },
  { path: 'logica/somadores', component: HomeSomadoresComponent },
  { path: 'logica/combinacionais', component: HomeCombinacionaisComponent },
  { path: 'logica/sequenciais', component: HomeSequenciaisComponent },

  // CPU
  { path: 'cpu/ciclo', component: HomeCicloComponent },

  // Assembly
  { path: 'assembly/simulador', component: HomeAssemblyComponent },
  { path: 'assembly/ciclo', redirectTo: 'cpu/ciclo' },   // endereço antigo (links já passados aos alunos)
  { path: 'assembly/executor', component: ExecutorAssemblyComponent },
  { path: 'assembly/tradutor', component: TradutorCComponent },
  { path: 'assembly/exercicios', component: ExerciciosAssemblyComponent },

  { path: '**', redirectTo: '' },
];

@NgModule({
  // useHash: sem isso, recarregar uma página no GitHub Pages dá 404
  imports: [RouterModule.forRoot(routes, { useHash: true, scrollPositionRestoration: 'enabled' })],
  exports: [RouterModule],
})
export class AppRoutingModule { }
