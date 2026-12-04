import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class AlertService {

  success(message: string) {
    return Swal.fire('Success', message, 'success');
  }

  error(message: string) {
    return Swal.fire('Error', message, 'error');
  }

  warning(message: string) {
    return Swal.fire('Warning', message, 'warning');
  }

  info(message: string) {
    return Swal.fire('Information', message, 'info');
  }

  confirm(message: string) {
    return Swal.fire({
      title: 'Are you sure?',
      text: message,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes',
      cancelButtonText: 'Cancel'
    });
  }

}
