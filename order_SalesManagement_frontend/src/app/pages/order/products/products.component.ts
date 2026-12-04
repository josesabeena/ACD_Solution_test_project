import { Component, OnInit } from '@angular/core';
import { ApiUrls } from 'src/app/shared/services/apiEndpoints';
import { CommonService } from 'src/app/shared/services/common.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-products',
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.scss']
})
export class ProductsComponent implements OnInit {
  stockList: any = [];
  currentPage: number = 1;
  pageSize: number = 5;
  Math = Math;
  constructor(public api: CommonService) { }

  ngOnInit(): void {
    this.getItems();
  }

  public getItems(): void {

    let url = environment.url + ApiUrls.GetItems
    this.api.get(url, '').subscribe((res: any) => {
      if (res.status == true) {
        this.stockList = res.data;
      } else {
        this.stockList = []; this.currentPage = 1;
      }

    });



  }


  get totalPages(): number {
    return Math.ceil(this.stockList.length / this.pageSize);
  }

  get paginatedStockList(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;

    return this.stockList.slice(
      startIndex,
      startIndex + this.pageSize
    );
  }

  get pages(): number[] {
    return Array.from(
      { length: this.totalPages },
      (_, i) => i + 1
    );
  }

  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  onPageSizeChange(size: number) {
    this.pageSize = Number(size);
    this.currentPage = 1;
  }

}
