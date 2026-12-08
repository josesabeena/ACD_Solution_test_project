import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { AppRoutingModule } from 'src/app/app-routing.module';
import { AlertService } from 'src/app/shared/alert.service';
import { PdfService } from 'src/app/shared/pdf.service';
import { ApiUrls } from 'src/app/shared/services/apiEndpoints';
import { CommonService } from 'src/app/shared/services/common.service';
import { environment } from 'src/environments/environment';
import * as pdfjsLib from 'pdfjs-dist';
import { empty } from 'rxjs';
(pdfjsLib as any).GlobalWorkerOptions.workerSrc = 'assets/pdf.worker.min.js';
@Component({
  selector: 'app-order-form',
  templateUrl: './order-form.component.html',
  styleUrls: ['./order-form.component.scss']
})
export class OrderFormComponent implements OnInit {

  @Input() orderId?: number;
  @Output() saved = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();
  availableItems: any[] = [];
  order: any = this.emptyOrder();
  accounts: any = [];
  items: any[] = [];
  itemSearch = '';
  selectedItemId = {};
  line: any = { quantity: 0, unitPrice: 0, discount: 0, tax: 0 };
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
  ordertext: string = '';
  constructor(private api: CommonService, public alert: AlertService, public pdfService: PdfService) { this.loadAccounts(); }
  ngOnInit(): void {
    console.log("orderId", this.orderId);
    this.searchItems();
    this.ordertext = 'Purchase order';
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
  showHideAccountSection(): void {
    this.showAccount = true
    this.newAccount = { accountName: '', contactNumber: '', emailAddress: '' };
  }

  selectOrderType(event: any) {
    console.log("event", event.id);
    this.order.accountID = '';
    this.ordertext = event.id === 'Sale' ? 'Sales Order' : 'Purchase Order';
    this.loadAccounts();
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
        console.log("this.accounts", this.accounts);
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
        this.availableItems = this.items;

      } else {
        this.items = []
      }

    });
  }
  onPriceChange(value: string, line: any) {

    // Remove commas
    let amount = value.replace(/,/g, '');

    // Allow only numbers and decimal
    amount = amount.replace(/[^0-9.]/g, '');

    line.unitPrice = amount ? Number(amount) : 0;

    this.gettax(null);
  }
  onDiscountChange
    (value: string, line: any) {

    // Remove commas
    let amount = value.replace(/,/g, '');

    // Allow only numbers and decimal
    amount = amount.replace(/[^0-9.]/g, '');

    line.discount = amount ? Number(amount) : 0;

    this.gettax(null);
  }
  selectItem(event: any) {
    console.log("selectItem", event, this.selectedItemId);
    const item = event //this.items.find(i => i.itemID === Number(this.selectedItemId));


    if (!item) return;
    let unitprice = this.order.orderType === 'Purchase' ? item.purchasePrice : item.salePrice
    let quantity = 0;
    let total = quantity * unitprice;
    let discount = total - 0

    let taxval = (discount / 100) * 5 //line.tax
    this.line = {

      itemID: item.itemID,
      itemName: item.itemName,
      itemUOM: item.itemUOM,
      quantity: 0,
      unitPrice: this.order.orderType === 'Purchase' ? item.purchasePrice : item.salePrice,
      discount: 0, stockQty: item.stockQty,
      tax: taxval
    };


  }
  clearSelectedItem() {
    //   this.line.itemID = 0;
    //   this.line.itemCode = '';
    //   this.line.itemName = '';

    this.line.quantity = 0;
    this.line.unitPrice = 0;
    this.line.discount = 0;
    this.line.tax = 0;
    this.line.stockQty = 0;
  }

  addLine() {

    if (!this.order.accountID) {
      this.alert.warning('Select an account.');
      return;
    }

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

    const selectedItemIDs = this.order.details
      .map((x: any) => Number(x.itemID));

    this.availableItems = this.items.filter((item: any) =>
      !selectedItemIDs.includes(Number(item.itemID))
    );


  }
  refreshAvailableItems(): void {
    console.log("this.order.details", this.order.details)

    const selectedItemIDs = this.order.details
      .map((x: any) => x.itemCode);
    console.log("this.order.details selectedItemIDs", selectedItemIDs)

    this.availableItems = this.items.filter((item: any) =>
      !selectedItemIDs.includes(item.itemCode)
    );
    console.log("this.order.details availableItems", this.availableItems)

  }
  showHideItems() {
    this.showItem = true
    this.newItem = { itemCode: '', itemName: '', itemUOM: '', purchasePrice: 0, salePrice: 0 };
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
          const selectedItemIDs = this.order.details
            .map((x: any) => Number(x.itemID));

          this.availableItems = this.items.filter((item: any) =>
            !selectedItemIDs.includes(Number(item.itemID))
          );
        }
      });
  }



  public saveAccount(): void {

    if (!this.newAccount.accountName?.trim()) {
      this.alert.error('Please enter account name');
      return;
    }

    if (!/^[0-9]{10}$/.test(this.newAccount.contactNumber || '')) {
      this.alert.error('Please enter a valid 10-digit mobile number');
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(this.newAccount.emailAddress || '')) {
      this.alert.error('Please enter a valid email address');
      return;
    }

    const accountType = this.order.orderType === 'Purchase' ? 'Supplier' : 'Customer';
    /* { ... this.newAccount, accountType }; */
    let postData = {
      accountName: this.newAccount.accountName,
      accountType: accountType,
      contactNumber: this.newAccount.contactNumber.toString(),
      emailAddress: this.newAccount.emailAddress
    }

    let url = environment.url + ApiUrls.AddAccount

    this.api.post(url, postData)

      .subscribe((r: any) => {
        console.log("saveAccount", r);

        this.loadAccounts();
        setTimeout(() => {
          this.order.accountID = r.data.accountID; this.showAccount = false;
          this.newAccount = { accountName: '', contactNumber: '', emailAddress: '' };
        }, 500);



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
          this.selectedItemId = res.data.itemCode;
          // this.newItem.itemCode = res.data.itemID;;
          let val = res.data
          this.newItem = { itemCode: '', itemName: '', itemUOM: '', purchasePrice: 0, salePrice: 0 };
          setTimeout(() => { this.selectItem(val); }, 300);
        } else {
          this.newItem = { itemCode: '', itemName: '', itemUOM: '', purchasePrice: 0, salePrice: 0 };
          this.alert.error(res.message)
          this.showItem = false; this.searchItems();
          this.selectedItemId = {};
        }


      });
  }

  closeItems() {
    this.showItem = false
    this.newItem = { itemCode: '', itemName: '', itemUOM: 'Nos', purchasePrice: 0, salePrice: 0 };
  }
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
    console.log("this.order", this.order,)



    if (this.order?.details.length > 0) {
      this.pdfService.generateOrderPDF(this.order);
    } else {
      this.alert.error("Please add an items to view")
    }


  }

  /*   async uploadPDF(event: any) {
  
      const file = event.target.files[0];
  
      if (!file) {
        return;
      }
  
      if (file.type !== 'application/pdf') {
        this.alert.warning('Please upload a PDF file.');
        return;
      }
  
      try {
  
        const arrayBuffer = await file.arrayBuffer();
  
        const pdf = await (pdfjsLib as any).getDocument({
          data: arrayBuffer
        }).promise;
  
        let extractedText = '';
  
        for (let i = 1; i <= pdf.numPages; i++) {
  
          const page = await pdf.getPage(i);
  
          const content = await page.getTextContent();
  
          const pageText = content.items
            .map((item: any) => item.str)
            .join(' ');
  
          extractedText += pageText + '\n';
        }
  
        console.log('Extracted PDF Text:', extractedText);
  
        const jsonData = this.convertPDFToJSON(extractedText);
  
        console.log('PDF JSON Data:', jsonData);
  
        this.alert.success('PDF uploaded and processed successfully.');
  
      }
      catch (error) {
  
        console.error('PDF Error:', error);
  
        this.alert.error('Unable to read PDF file.');
  
      }
  
      event.target.value = '';
  
    }
   
    convertPDFToJSON(text: string) {
  
      // 1. Normalize extracted PDF text
      const cleanText = text
        .replace(/\r?\n/g, ' ')
        .replace(/\s+/g, ' ')
        .replace(/S\.\s*N\s*o/gi, 'S.No')
        .replace(/UO\s*M/gi, 'UOM')
        .replace(/Qt\s*y/gi, 'Qty')
        .replace(/No\s*s/gi, 'Nos')
        .trim();
  
      // 2. Extract header information
      const getValue = (label: string, nextLabels: string[]) => {
  
        const next = nextLabels.join('|');
  
        const regex = new RegExp(
          label + '\\s*:\\s*(.*?)\\s*(?=' + next + '|$)',
          'i'
        );
  
        return cleanText.match(regex)?.[1]?.trim() || '';
      };
  
      // 3. Convert string to number
      const toNumber = (value: string) => {
  
        return Number(value.replace(/,/g, '')) || 0;
  
      };
  
      const orderNo = getValue(
        'Order No',
        ['Order Date']
      );
  
      const orderDate = getValue(
        'Order Date',
        ['Order Type']
      );
  
      const orderType = getValue(
        'Order Type',
        ['Account']
      );
  
      const accountName = getValue(
        'Account',
        ['S\\.No', 'Code']
      );
  
      // 4. Extract only the item table section
      const tableStart = cleanText.search(
        /S\.?\s*N\s*o\s+Code\s+Item\s+Name/i
      );
  
      const tableEnd = cleanText.search(
        /\bNet\s+Total\b/i
      );
  
      let tableText = '';
  
      if (tableStart !== -1) {
  
        tableText = cleanText.substring(
          tableStart,
          tableEnd !== -1 && tableEnd > tableStart
            ? tableEnd
            : cleanText.length
        );
  
      }
  
      // 5. Extract item details
      const itemRegex =
        /(\d+)\s+(ITM[A-Z0-9-]+)\s+(.+?)\s+Nos\s+(\d+)\s+([\d,]+\.\d{2})\s+([\d,]+\.\d{2})\s+([\d,]+\.\d{2})\s+([\d,]+\.\d{2})\s+([\d,]+\.\d{2})/gi;
  
      const details: any[] = [];
  
      let match;
  
      while ((match = itemRegex.exec(tableText)) !== null) {
  
        details.push({
  
          slNo: Number(match[1]),
  
          itemCode: match[2],
  
          itemName: match[3].trim(),
  
          itemUOM: 'Nos',
  
          quantity: Number(match[4]),
  
          unitPrice: toNumber(match[5]),
  
          amount: toNumber(match[6]),
  
          discount: toNumber(match[7]),
  
          tax: toNumber(match[8]),
  
          total: toNumber(match[9])
  
        });
  
      }
  
      // 6. Extract summary information
      const getSummary = (label: string) => {
  
        const regex = new RegExp(
          '\\b' + label + '\\s+([\\d,]+\\.\\d{2})',
          'i'
        );
  
        const result = cleanText.match(regex);
  
        return result
          ? toNumber(result[1])
          : 0;
  
      };
  
      // 7. Return final JSON
      const jsonData = {
  
        orderNo: orderNo,
  
        orderDate: orderDate,
  
        orderType: orderType,
  
        accountName: accountName,
  
        details: details,
  
        summary: {
  
          amount: getSummary('Amount'),
  
          discount: getSummary('Discount'),
  
          netTotal: getSummary('Net Total'),
  
          tax: getSummary('Tax'),
  
          payable: getSummary('Payable')
  
        }
  
      };
  
      console.log('Final PDF JSON:', jsonData);
  
      return jsonData;
  
    } */

  /*  async uploadPDF(event: any) {
     const file = event.target.files[0];
     if (!file) return;
 
     if (file.type !== 'application/pdf') {
       this.alert.warning('Please upload a PDF file.');
       return;
     }
 
     try {
       const arrayBuffer = await file.arrayBuffer();
       const pdf = await (pdfjsLib as any).getDocument({ data: arrayBuffer }).promise;
 
       let extractedText = '';
 
       for (let i = 1; i <= pdf.numPages; i++) {
         const page = await pdf.getPage(i);
         const content = await page.getTextContent();
 
         // Keep visual lines together (group by Y position)
         let lastY: number | null = null;
         let pageText = '';
 
         for (const item of content.items as any[]) {
           const y = Math.round(item.transform[5]);
           if (lastY !== null && Math.abs(y - lastY) > 2) {
             pageText += '\n';
           } else if (pageText && !pageText.endsWith('\n')) {
             pageText += ' ';
           }
           pageText += item.str;
           lastY = y;
         }
 
         extractedText += pageText + '\n';
       }
 
       console.log('Extracted PDF Text:', extractedText);
 
       const jsonData = this.convertPDFToJSON(extractedText);
       console.log('PDF JSON Data:', jsonData);
 
       if (!jsonData.details.length) {
         this.alert.warning('No item rows found in the PDF.');
       } else {
         this.alert.success('PDF uploaded and processed successfully.');
 
       }
     } catch (error) {
       console.error('PDF Error:', error);
       this.alert.error('Unable to read PDF file.');
     }
 
     event.target.value = '';
   } */
  async uploadPDF(event: any) {

    this.emptyOrder();
    this.order.details = [];
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      this.alert.warning('Please upload a PDF file.');
      input.value = '';
      return;
    }

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await (pdfjsLib as any).getDocument({ data: arrayBuffer }).promise;

      let extractedText = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();

        let lastY: number | null = null;
        let pageText = '';
        for (const item of content.items as any[]) {
          const y = Math.round(item.transform[5]);
          if (lastY !== null && Math.abs(y - lastY) > 2) pageText += '\n';
          else if (pageText && !pageText.endsWith('\n')) pageText += ' ';
          pageText += item.str;
          lastY = y;
        }
        extractedText += pageText + '\n';
      }

      const jsonData = this.convertPDFToJSON(extractedText);

      if (!jsonData.details.length) {
        this.alert.warning('No item rows found in the PDF.');
      } else {
        await this.applyPdfToOrder(jsonData);
      }
    } catch (error) {
      console.error('PDF Error:', error);
      this.alert.error('Unable to read PDF file.');
    }

    input.value = '';
  }
  convertPDFToJSON(text: string) {

    // 1. Normalize whitespace only (no risky replaces)
    const cleanText = text.replace(/\s+/g, ' ').trim();

    const toNumber = (value: string) => Number(value.replace(/,/g, '')) || 0;

    const getText = (regex: RegExp) => cleanText.match(regex)?.[1]?.trim() || '';

    const getAmount = (regex: RegExp) => {
      const m = cleanText.match(regex);
      return m ? toNumber(m[1]) : 0;
    };

    // 2. Header
    const orderNo = getText(/Order\s*No\.?\s*:?\s*(\S+)/i);
    const orderDate = getText(/Order\s*Date\s*:?\s*(\S+)/i);
    const orderType = getText(/Order\s*Type\s*:?\s*(.+?)\s+Account\b/i);
    const accountName = getText(/Account\s*:?\s*(.+?)\s+Item\s+Details/i);

    // 3. Item table section
    const tableStart = cleanText.search(/Sl\.?\s+Code\s+Description/i);
    const tableEnd = cleanText.search(/\bAmount\s+[\d,]+\.\d{2}\s+Less/i);

    let tableText = '';
    if (tableStart !== -1) {
      tableText = cleanText.substring(
        tableStart,
        tableEnd > tableStart ? tableEnd : cleanText.length
      );
    }

    // 4. Item rows:
    // SlNo Code Description UOM Qty Price Amount Discount Tax Total
    const itemRegex =
      /(\d+)\s+(ITM[A-Z0-9-]+)\s+(.+?)\s+([A-Za-z]+)\s+(\d+(?:\.\d+)?)\s+([\d,]+\.\d{2})\s+([\d,]+\.\d{2})\s+([\d,]+\.\d{2})\s+([\d,]+\.\d{2})\s+([\d,]+\.\d{2})/g;

    const details: any[] = [];
    let match: RegExpExecArray | null;

    while ((match = itemRegex.exec(tableText)) !== null) {
      details.push({
        slNo: Number(match[1]),
        itemCode: match[2],
        itemName: match[3].trim(),
        itemUOM: match[4],
        quantity: Number(match[5]),
        unitPrice: toNumber(match[6]),
        amount: toNumber(match[7]),
        discount: toNumber(match[8]),
        tax: toNumber(match[9]),
        total: toNumber(match[10])
      });
    }

    // 5. Summary
    const summary = {
      amount: getAmount(/(?:^|\s)Amount\s+([\d,]+\.\d{2})/i),
      discount: getAmount(/Less:?\s*Discount\s+([\d,]+\.\d{2})/i),
      netTotal: getAmount(/Net\s+Total\s+([\d,]+\.\d{2})/i),
      tax: getAmount(/(?:^|\s)Tax\s+([\d,]+\.\d{2})/i),
      payable: getAmount(/Payable\s+([\d,]+\.\d{2})/i)
    };

    const jsonData = { orderNo, orderDate, orderType, accountName, details, summary };

    console.log('Final PDF JSON:', jsonData);
    return jsonData;
  }
  pendingPdf: any = null;

  /*   async applyPdfToOrder(pdf: any): Promise<void> {
  
      // 1. Validate order type against the one selected on the screen
      const pdfType = this.findOrderType(pdf.orderType);
  
      if (!pdfType) {
        this.alert.warning(`Invalid order type "${pdf.orderType}" in PDF.`);
        return;
      }
  
      if (this.order.orderType) {
        const selectedType = this.findOrderType(this.order.orderType);
  
        if (!selectedType || selectedType.id !== pdfType.id) {
          this.alert.warning(
            `Invalid order type. Selected: ${selectedType?.text ?? this.order.orderType}, PDF: ${pdf.orderType}.`
          );
          return;
        }
      }
  
  
      // 1. Order date 
      this.order.orderDate = this.toInputDate(pdf.orderDate);
      this.order.orderNo = pdf.orderNo;
      this.orderId = pdf.orderNo;
      // 2. Order type
      const type = this.orderTypes.find((t: any) =>
        [t.id, t.text].some(v => String(v).toLowerCase() === pdf.orderType.toLowerCase())
      );
  
  
  
      if (!type) {
        this.alert.warning(`Order type "${pdf.orderType}" not found.`);
        return;
      }
  
      this.order.orderType = type.id;
      await this.selectOrderType(type);      // loads accounts / items for this type
  
      // 3. Account
      const account = this.accounts.find((a: any) =>
        a.accountName?.trim().toLowerCase() === pdf.accountName.trim().toLowerCase()
      );
  
      if (!account) {
        // Keep parsed data, open the New Account form with the name filled in
        this.pendingPdf = pdf;
        this.showAccount = true;
        this.newAccount.accountName = pdf.accountName;
        this.alert.warning(
          `"${pdf.accountName}" is not in your accounts. Save the account to continue.`
        );
        return;
      }
  
      this.order.accountID = account.accountID;
      await this.selectAccount(account);
  
      // 4. Item lines
      const missing: string[] = [];
  
      const lines = pdf.details.map((row: any) => {
        const master = this.availableItems?.find((i: any) => i.itemCode === row.itemCode);
        if (!master) missing.push(row.itemCode);
  
        return {
          itemID: master?.itemID,
          itemCode: row.itemCode,
          itemName: master?.itemName ?? row.itemName,
          itemUOM: master?.itemUOM ?? row.itemUOM,
          quantity: row.quantity,
          unitPrice: row.unitPrice,
          itemAmount: row.amount,
          discount: row.discount,
          tax: row.tax,
          totalAmount: row.amount - row.discount   // tax is added only in Payable
        };
      });
  
      this.order.details = lines;                  // new array reference => table refreshes
      this.recalcTotals();
      this.refreshAvailableItems();
      this.pendingPdf = null;
  
      if (missing.length) {
        this.alert.warning(`Items not in item master: ${missing.join(', ')}`);
      } else {
        this.alert.success('PDF data loaded. Review and click Save.');
      }
    } */

  async applyPdfToOrder(pdf: any): Promise<void> {
    this.order.details = []
    this.orderId = 0;
    this.order.accountID = ''
    // 1. Validate order type against the one selected on the screen
    const pdfType = this.findOrderType(pdf.orderType);

    if (!pdfType) {
      this.alert.warning(`Invalid order type "${pdf.orderType}" in PDF.`);
      this.emptyOrder();
      this.order.details = []
      return;
    }

    if (this.order.orderType) {
      const selectedType = this.findOrderType(this.order.orderType);

      if (!selectedType || selectedType.id !== pdfType.id) {
        this.alert.warning(
          `Invalid order type. Selected: ${selectedType?.text ?? this.order.orderType}, PDF: ${pdf.orderType}.`
        );
        this.emptyOrder();
        this.order.details = []

        return;
      }
    }

    // 2. Order date and order no
    this.order.orderDate = this.toInputDate(pdf.orderDate);
    this.order.orderNo = pdf.orderNo;
    this.orderId = pdf.orderNo;   // see note below

    // 3. Order type (load accounts / items only if the user hasn't selected it yet)
    if (!this.order.orderType) {
      this.order.orderType = pdfType.id;
      await this.selectOrderType(pdfType);
    }

    // 4. Account
    const account = this.accounts.find((a: any) =>
      a.accountName?.trim().toLowerCase() === pdf.accountName.trim().toLowerCase()
    );

    if (!account) {
      this.pendingPdf = pdf;
      this.showAccount = true;
      this.newAccount.accountName = pdf.accountName;
      this.alert.warning(
        `"${pdf.accountName}" is not in your accounts. Save the account to continue.`
      );
      return;
    }

    this.order.accountID = account.accountID;
    await this.selectAccount(account);

    // 5. Item lines
    const missing: string[] = [];
    const outOfStock: string[] = [];
    const lines: any[] = [];

    // Stock only matters when selling, not buying
    // const checkStock = this.order.orderType !== 'Purchase';

    // Set to true to check stock for every order type
    const checkStock = true;

    for (const row of pdf.details) {
      const master = this.items?.find((i: any) => i.itemCode === row.itemCode);

      if (!master) {
        missing.push(row.itemCode);
      }

      // Skip items with zero stock
      if (checkStock && master && Number(master.stockQty) <= 0) {
        outOfStock.push(`${row.itemName} (${row.itemCode})`);
        continue;
      }

      lines.push({
        itemID: master?.itemID,
        itemCode: row.itemCode,
        itemName: master?.itemName ?? row.itemName,
        itemUOM: master?.itemUOM ?? row.itemUOM,
        quantity: row.quantity,
        unitPrice: row.unitPrice,
        itemAmount: row.amount,
        discount: row.discount,
        tax: row.tax,
        totalAmount: row.amount - row.discount
      });
    }
    /*   for (const row of pdf.details) {
        const master = this.items?.find((i: any) => i.itemCode === row.itemCode);
  
        if (!master) {
          missing.push(row.itemCode);
        }
  
        // Skip items with zero stock
        console.log("master", master)
        if (checkStock && master && Number(master.stockQuantity) <= 0) {
  
          outOfStock.push(`${master.itemName} (${row.itemCode})`);
          continue;
        }
  
        lines.push({
          itemID: master?.itemID,
          itemCode: row.itemCode,
          itemName: master?.itemName ?? row.itemName,
          itemUOM: master?.itemUOM ?? row.itemUOM,
          quantity: row.quantity,
          unitPrice: row.unitPrice,
          itemAmount: row.amount,
          discount: row.discount,
          tax: row.tax,
          totalAmount: row.amount - row.discount
        });
      } */

    this.pendingPdf = null;

    if (outOfStock.length) {
      this.alert.error(`Stock is 0, these items were not added: ${outOfStock.join(', ')}`);
    }

    if (!lines.length) {
      return;   // nothing to load
    }

    this.order.details = lines;
    this.selectedItemId = {};
    this.recalcTotals();
    this.refreshAvailableItems();

    if (missing.length) {
      this.alert.warning(`Items not in item master: ${missing.join(', ')}`);
    } else if (!outOfStock.length) {
      this.alert.success('PDF data loaded. Review and click Save.');
    }
  }
  private toInputDate(value: string): string {
    // "07-Dec-2026" -> "2026-12-07"
    const months: any = {
      jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
      jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12'
    };
    const m = value.match(/(\d{1,2})[-\/ ]([A-Za-z]{3})[a-z]*[-\/ ](\d{4})/);
    if (!m) return '';
    return `${m[3]}-${months[m[2].toLowerCase()]}-${m[1].padStart(2, '0')}`;
  }

  private recalcTotals(): void {
    // const d = this.order.details;
    // this.amount = d.reduce((s: number, x: any) => s + x.itemAmount, 0);
    // this.discount = d.reduce((s: number, x: any) => s + x.discount, 0);
    // this.total = this.amount - this.discount;
    // this.taxAmountCal = d.reduce((s: number, x: any) => s + x.tax, 0);
  }
  private findOrderType(value: any) {
    const v = String(value ?? '').trim().toLowerCase();
    return this.orderTypes.find((t: any) =>
      String(t.id).toLowerCase() === v || String(t.text).toLowerCase() === v
    );
  }
}
