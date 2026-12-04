import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/shared/alert.service';

@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss']
})
export class LayoutComponent implements OnInit {

  userName: string = 'Admin';

  constructor(private router: Router, public alert: AlertService) { }

  ngOnInit(): void {
    // Replace with the actual logged-in user data
    this.userName = localStorage.getItem('userName') || 'Admin';
  }

  logout(): void {

    this.alert.confirm(`Are you sure you want to logout?`)
      .then((result) => {
        if (result.isConfirmed) {
          localStorage.clear();
          sessionStorage.clear();
          this.router.navigate(['/auth/login']);
        }
      });


    /* if (confirm('Are you sure you want to logout?')) {
      localStorage.clear();
      sessionStorage.clear();
      this.router.navigate(['/auth/login']);
    } */
  }
}