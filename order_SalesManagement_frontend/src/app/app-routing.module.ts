import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { AuthGuard } from './auth/auth.guard';
import { LayoutComponent } from './pages/layout/layout.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { ProductsComponent } from './pages/order/products/products.component';

const routes: Routes = [

  // Authentication module
  {
    path: 'auth',
    loadChildren: () =>
      import('./pages/auth/auth.module')
        .then(m => m.AuthModule)
  },

  // Protected application layout
  {
    path: '',
    component: LayoutComponent,
    canActivate: [AuthGuard],
    children: [

      {
        path: 'dashboard',
        loadChildren: () =>
          import('./pages/order/order.module')
            .then(m => m.OrderModule)
      },

      {
        path: 'order',
        loadChildren: () =>
          import('./pages/order/order.module')
            .then(m => m.OrderModule)
      },

      // Temporary placeholders until real modules exist
      {
        path: 'products', component: ProductsComponent

      },

      {
        path: 'customers',
        loadChildren: () =>
          import('./pages/order/order.module')
            .then(m => m.OrderModule)
      },

      {
        path: 'profile', component: ProfileComponent
      },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      }
    ]
  },

  {
    path: '**',
    redirectTo: 'dashboard'
  }

];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }