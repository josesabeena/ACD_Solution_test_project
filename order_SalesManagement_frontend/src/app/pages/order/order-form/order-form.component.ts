import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { AppRoutingModule } from 'src/app/app-routing.module';
import { AlertService } from 'src/app/shared/alert.service';
import { PdfService } from 'src/app/shared/pdf.service';
import { ApiUrls } from 'src/app/shared/services/apiEndpoints';
import { CommonService } from 'src/app/shared/services/common.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-order-form',
  templateUrl: './order-form.component.html',
  styleUrls: ['./order-form.component.scss']
})
export class OrderFormComponent implements OnInit {

  @Input() orderId?: number;
  @Output() saved = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  order: any = this.emptyOrder();
  accounts: any = [];
  items: any[] = [];
  itemSearch = '';
  selectedItemId = {};
  line: any = { quantity: 1, unitPrice: 0, discount: 0, tax: 0 };
  showAccount = false;
  showItem = false;
  newAccount: any = { accountName: '', contactNumber: '', emailAddress: '' };
  newItem: any = { itemCode: '', itemName: '', itemUOM: 'Nos', purchasePrice: 0, salePrice: 0 };
  selectedCountry: any;
  //  <option value="Purchase" > Purchase </option>
  //   < option value = "Sale" > Sale </option>
  public orderTypes = [{ id: "Purchase", text: "Purchase" }, { id: "Sale", text: "Sale" }]
  countries = [
    { id: 1, name: 'India' },
    { id: 2, name: 'USA' },
    { id: 3, name: 'UK' },
    { id: 4, name: 'Canada' },
    { id: 5, name: 'Australia' }
  ];
  constructor(private api: CommonService, public alert: AlertService, public pdfService: PdfService) { this.loadAccounts(); }
  ngOnInit(): void {
    console.log("orderId", this.orderId);
    this.searchItems();
  }

  onCountryChange(event: any) {
    console.log('Selected Country:', event);
  }
  ngOnChanges(changes: SimpleChanges) {

    if (changes['orderId']) {

      if (this.orderId) {

        let url = environment.url + ApiUrls.GetOrder;
        console.log("url", url, this.orderId);
        this.api.get(`${url}/${this.orderId}`, {}).subscribe((o: any) => {

          if (o.status === true) {
            console.log("this.order", o.data)
            this.order = {
              ...o.data,
              orderDate: o.data.orderDate
                ? new Date(o.data.orderDate).toISOString().substring(0, 10)
                : new Date().toISOString().substring(0, 10)
            };

            // this.taxAmountCal = this.order.tax;
            // this.payable = 
            this.loadAccounts();


          } else {
            this.order = this.emptyOrder();
          }

        });

      } else {
        this.order = this.emptyOrder();
      }

    }

  }
  selectOrderType(event: any) {
    console.log("event", event);
  }
  emptyOrder() {
    return {
      orderDate: new Date().toISOString().substring(0, 10), orderType: 'Purchase',
      accountID: null, reference: '', narration: '', details: [] as any[]
    };
  }

  get taxAmountCal() {


    return this.order.details.reduce((s: number, d: any) => s + d.tax, 0);
  }
  get amount() {


    return this.order.details.reduce((s: number, d: any) => s + d.itemAmount, 0);
  }
  get discount() { return this.order.details.reduce((s: number, d: any) => s + d.discount, 0); }
  get total() { return this.amount - this.discount; }

  loadAccounts() {
    const type = this.order.orderType === 'Purchase' ? 'Supplier' : 'Customer';


    let url = environment.url + ApiUrls.GetAccount

    let params = {
      type: type
    };
    this.api.get(url, params).subscribe((res: any) => {

      if (res.status == true) {
        this.accounts = res.data;

      } else {
        this.accounts = []
      }

    });
  }
  typeChanged() {

    this.order.accountID = null; this.order.details = []; this.loadAccounts();
  }
  searchItems() {

    let url = environment.url + ApiUrls.GetItems
    this.api.get(url, this.itemSearch).subscribe((res: any) => {
      if (res.status == true) {
        this.items = res.data;
      } else {
        this.items = []
      }

    });
  }
  selectItem(event: any) {
    const item = event //this.items.find(i => i.itemID === Number(this.selectedItemId));
    if (!item) return;
    let unitprice = this.order.orderType === 'Purchase' ? item.purchasePrice : item.salePrice
    let quantity = 1;
    let total = quantity * unitprice;
    let discount = total - 0

    let taxval = (discount / 100) * 5 //line.tax
    this.line = {

      itemID: item.itemID,
      itemName: item.itemName,
      itemUOM: item.itemUOM,
      quantity: 1,
      unitPrice: this.order.orderType === 'Purchase' ? item.purchasePrice : item.salePrice,
      discount: 0, stockQty: item.stockQty,
      tax: taxval
    };


  }
  /*   addLine() {
      if (!this.line.itemID || this.line.quantity <= 0) { this.alert.warning('Select an item and enter a valid quantity.'); return; }
      if (this.line.discount > this.line.quantity * this.line.unitPrice) { alert('Discount cannot exceed amount.'); return; }
      if (this.order.orderType === 'Sale' && this.line.quantity > this.line.stockQty) {
        this.alert.warning(`Available stock is ${this.line.stockQty}.`); return;
      }
      const itemAmount = this.line.quantity * this.line.unitPrice;
      this.order.details.push({ ...this.line, itemAmount, totalAmount: itemAmount - this.line.discount });
      this.selectedItemId = 0; this.line = { quantity: 1, unitPrice: 0, discount: 0 };
    } */

  addLine() {

    if (!this.line.itemID || this.line.quantity <= 0) {
      this.alert.warning('Select an item and enter a valid quantity.');
      return;
    }

    if (this.line.discount > this.line.quantity * this.line.unitPrice) {
      this.alert.warning('Discount cannot exceed amount.');
      return;
    }

    if (this.order.orderType === 'Sale' && this.line.quantity > this.line.stockQty) {
      this.alert.warning(`Available stock is ${this.line.stockQty}.`);
      return;
    }

    // Get selected item details
    const selectedItem = this.items.find(
      (x: any) => x.itemID == this.line.itemID
    );

    const itemAmount = this.line.quantity * this.line.unitPrice;

    this.order.details.push({

      ...this.line,

      itemCode: selectedItem?.itemCode || '',
      itemName: selectedItem?.itemName || '',
      itemUOM: selectedItem?.itemUOM || '',
      itemAmount: itemAmount,
      totalAmount: itemAmount - this.line.discount,
      itemTax: ((itemAmount - this.line.discount) / 100) * 5
    });

    this.selectedItemId = {};

    this.line = {
      quantity: 1,
      unitPrice: 0,
      discount: 0,
      tax: 0
    };

  }

  gettax(e: any) {
    console.log('e', e);
    let total = this.line.quantity * this.line.unitPrice;
    let discount = total - this.line.discount

    let taxval = (discount / 100) * 5 //line.tax

    this.line.tax = taxval //discount - 
  }

  removeLine(index: number) {





    this.alert.confirm(`Are you sure, Do you want to delete this items?`)
      .then((result) => {
        if (result.isConfirmed) {
          this.order.details.splice(index, 1);
        }
      });
  }



  public saveAccount(): void {
    const accountType = this.order.orderType === 'Purchase' ? 'Supplier' : 'Customer';

    let postData = { ... this.newAccount, accountType };
    let url = environment.url + ApiUrls.AddAccount

    this.api.post(url, postData)

      .subscribe((r: any) => {
        console.log("createEvent", r);
        this.order.accountID = r.accountID; this.showAccount = false; this.loadAccounts();

      });

  }
  selectAccount(event: any) {
    console.log("event", event)
  }
  saveItem() {

    let url = environment.url + ApiUrls.AddItems
    this.api.post(url, this.newItem).subscribe(
      (res: any) => {
        if (res.status == true) {
          this.showItem = false; this.searchItems();
          this.selectedItemId = res.data[0];


          // setTimeout(() => this.selectItem(), 300);
        } else {
          this.showItem = false; this.searchItems();
          this.selectedItemId = {};
        }


      });
  }

  closeItems() {
    this.showItem = false
    this.newItem = { itemCode: '', itemName: '', itemUOM: 'Nos', purchasePrice: 0, salePrice: 0 };
  }
  /*   save() { 
  
      if (!this.order.accountID) { this.alert.warning('Select an account.'); return; }
      if (!this.order.details.length) { this.alert.warning('Add at least one item.'); return; }
      const payload = {
        ...this.order,
        details: this.order.details.map((d: any) => ({
          itemID: d.itemID, quantity: d.quantity, unitPrice: d.unitPrice,
          discount: d.discount, reference: d.reference, narration: d.narration
        })),
        orderId: this.orderId
      };
  
  
      let url = environment.url + ApiUrls.CreateOrder
  
  
  
      this.api.post(url, payload).subscribe(
        (res: any) => {
          if (res.status == true) {
            this.alert.success(`Order saved. Order No: ${res.data.orderNo}`); this.saved.emit();
          }
  
  
        });
    } */


  save() {

    if (!this.order.accountID) {
      this.alert.warning('Select an account.');
      return;
    }

    if (!this.order.details.length) {
      this.alert.warning('Add at least one item.');
      return;
    }

    const payload = {
      ...this.order,
      tax: this.taxAmountCal,
      payable: this.total + this.taxAmountCal,
      details: this.order.details.map((d: any) => ({
        itemID: d.itemID,
        tax: d.tax,
        itemCode: d.itemCode,
        quantity: d.quantity,
        unitPrice: d.unitPrice,
        discount: d.discount,
        reference: d.reference,
        narration: d.narration
      }))
    };

    if (this.orderId) {

      // UPDATE EXISTING ORDER
      const url = `${environment.url}${ApiUrls.UpdateOrder}/${this.orderId}`;

      this.api.put(url, payload).subscribe(
        (res: any) => {

          if (res.status === true) {
            this.alert.success('Order updated successfully.');
            this.saved.emit();
            this.cancelled.emit()
          }

        }
      );

    } else {

      // CREATE NEW ORDER
      const url = environment.url + ApiUrls.CreateOrder;


      // console.log("url,payload", url, payload); return;
      this.api.post(url, payload).subscribe(
        (res: any) => {

          if (res.status === true) {
            this.alert.success(`Order saved. Order No: ${res.data.orderNo}`);
            this.saved.emit();
            this.cancelled.emit()
          }

        }
      );

    }

  }

  windowPrint() { /* window.print(); */
    console.log("this.order", this.order)

    if (this.order?.details.length > 0)
      this.pdfService.generateOrderPDF(this.order);

  }

}
