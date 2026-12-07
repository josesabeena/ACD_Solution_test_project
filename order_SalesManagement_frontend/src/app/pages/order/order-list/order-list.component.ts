import { Component, OnInit } from '@angular/core';
import { AlertService } from 'src/app/shared/alert.service';
import { PdfService } from 'src/app/shared/pdf.service';
import { ApiUrls } from 'src/app/shared/services/apiEndpoints';
import { CommonService } from 'src/app/shared/services/common.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-order-list',
  templateUrl: './order-list.component.html',
  styleUrls: ['./order-list.component.scss'],

})
export class OrderListComponent implements OnInit {
  orders: any[] = [];
  type = '';
  search = '';
  showForm = false;
  selectedId?: number;
  order: any = [];
  public orderTypes = [{ id: "", text: "All" }, { id: "Purchase", text: "Purchase" }, { id: "Sale", text: "Sale" }]
  constructor(private api: CommonService, private pdfService: PdfService, public alert: AlertService) { }
  ngOnInit() {
    setTimeout(() => {
      this.loadOrders(this.orderTypes[0].id);
    }, 1000);

  }

  loadOrders(event: any) {
    let postdata = {
      type: this.type, search: this.search
    }

    let url = environment.url + ApiUrls.GetOrder
    this.api.get(url, postdata).subscribe(
      (res: any) => {
        if (res.status == true) {
          this.orders = res.data;

          console.log("this.orders", this.orders);
        }
        else {
          this.orders = [];
        }


      });
  }
  selectOrderType(event: any) {
    console.log("event", event)
  }
  newOrder() { this.selectedId = undefined; this.showForm = true; }

  goBack() { this.selectedId = undefined; this.showForm = false; }

  edit(id: number) { this.selectedId = id; this.showForm = true; }
  closeForm() { this.showForm = false; this.loadOrders(this.orderTypes[0].id); }
  /*   remove(id: number) {
  
      let url = environment.url + ApiUrls.DeleteOrder/;
      if (confirm(`Delete order ${id}? Stock will be adjusted.`)) {
        this.api.deleteOrder(id).subscribe(() => this.loadOrders(), e => alert(e.error));
      }
    } */

  remove(id: number) {

    const url = environment.url + ApiUrls.DeleteOrder + '/' + id;

    /*  if (confirm(`Delete order ${id}? Stock will be adjusted.`)) {
 
       this.api.delete(url).subscribe(
         (res: any) => {
           if (res.status) {
             alert(res.message);
             this.loadOrders();
           } else {
             alert(res.message);
           }
 
         });
 
     } */

    this.alert.confirm(`Delete order ${id}? Stock will be adjusted`)
      .then((result) => {
        if (result.isConfirmed) {
          this.api.delete<any>(url).subscribe({
            next: (res) => {
              if (res.status) {
                this.alert.success(res.message);
                this.loadOrders(this.orderTypes[0].id);
              } else {
                this.alert.error(res.message);
              }
            },
            error: () => this.alert.error('Delete failed!')
          });
        }
      });
  }
  print(id: number) {
    // this.api.getOrder(id).subscribe(order => {
    //   const lines = order.details.map((d: any) =>
    //     `<tr><td>${d.itemName}</td><td>${d.quantity}</td><td>${d.unitPrice}</td><td>${d.totalAmount}</td></tr>`).join('');
    //   const w = window.open('', '_blank');
    //   if (!w) return;
    //   w.document.write(`<h2>Order ${order.orderNo}</h2><p>${order.orderType} - ${order.accountName}</p>
    //     <table border="1" cellpadding="6"><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr>${lines}</table>
    //     <h3>Net Total: ${order.totalAmount}</h3>`);
    //   w.document.close(); w.print();
    // });
    if (id) {

      let url = environment.url + ApiUrls.GetOrder;
      console.log("url", url, id);
      this.api.get(`${url}/${id}`, {}).subscribe((o: any) => {

        if (o.status === true) {

          this.order = {
            ...o.data,
            orderDate: o.data.orderDate
              ? new Date(o.data.orderDate).toISOString().substring(0, 10)
              : new Date().toISOString().substring(0, 10)
          };
          console.log("this.order", this.order)
          this.pdfService.generateOrderPDF(this.order);
          if (this.order.length > 0) {

          }
        } else {
          this.order = [];
        }

      });

    }

    /*    const orderData = {
         orderNo: 1001,
         orderDate: '01-12-2026',
         accountName: 'ABC Technologies',
   
         items: [
           {
             itemName: 'Laptop',
             uom: 'Nos',
             qty: 2,
             price: 30000,
             amount: 60000,
             discount: 90,
             total: 59910
           },
           {
             itemName: 'Mouse',
             uom: 'Pcs',
             qty: 9,
             price: 300,
             amount: 2700,
             discount: 80,
             total: 2620
           }
         ]
       }; */


  }
}
