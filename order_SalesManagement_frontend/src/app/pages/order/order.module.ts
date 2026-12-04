import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { OrderRoutingModule } from './order-routing.module';
import { OrderListComponent } from './order-list/order-list.component';
import { OrderFormComponent } from './order-form/order-form.component';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { ProductsComponent } from './products/products.component';


@NgModule({
  declarations: [
    OrderListComponent,
    OrderFormComponent,
    ProductsComponent,
  ],
  imports: [
    CommonModule,
    FormsModule, NgSelectModule,
    OrderRoutingModule
  ]
})
export class OrderModule { }
