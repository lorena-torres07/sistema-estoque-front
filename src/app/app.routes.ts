import { Routes } from '@angular/router';

export const appRoutes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    title: 'Dashboard · EstoqueUp',
    loadComponent: () => import('./pages/dashboard/dashboard.page').then(m => m.DashboardPage),
  },
  {
    path: 'catalogo',
    title: 'Catálogo de Produtos · EstoqueUp',
    loadComponent: () => import('./pages/catalogo/catalogo.page').then(m => m.CatalogoPage),
  },
  {
    path: 'movimentacoes',
    title: 'Movimentações · EstoqueUp',
    loadComponent: () => import('./pages/movimentacoes/movimentacoes.page').then(m => m.MovimentacoesPage),
  },
  {
    path: 'produtos',
    title: 'Produtos · EstoqueUp',
    loadComponent: () => import('./pages/produtos/produtos.page').then(m => m.ProdutosPage),
  },
  {
    path: 'categorias',
    title: 'Categorias · EstoqueUp',
    loadComponent: () => import('./pages/categorias/categorias.page').then(m => m.CategoriasPage),
  },
  { path: '**', redirectTo: 'dashboard' },
];
