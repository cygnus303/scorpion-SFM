import { CommonModule } from '@angular/common';
import { Component, EventEmitter, OnDestroy, Output, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { Subscription } from 'rxjs';
import { CommonService } from '../../services/common.service';
import { ExpenseGeneralService } from '../../services/expense-general.service';
import { IdentityService } from '../../services/identity.service';
import { SweetAlertService } from '../../services/sweet-alert.service';

@Component({
  selector: 'app-raise-alert-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgSelectModule],
  templateUrl: './raise-alert-modal.html',
  styleUrl: './raise-alert-modal.scss',
})
export class RaiseAlertModal implements OnDestroy {
  private sweetAlertService = inject(SweetAlertService);
  private expenseGeneralService = inject(ExpenseGeneralService);
  private commonService = inject(CommonService);
  private identityService = inject(IdentityService);

  @Output() alertSubmitted = new EventEmitter<{
    shipment: any;
    raiseAs: any;
    remarks: string;
  }>();

  public alertForm!: FormGroup;
  public isOpen: boolean = false;
  public isSubmitting: boolean = false;
  public isRaiseAsLoading: boolean = false;
  public selectedShipment: any = null;
  public fallbackCustomerName: string = '';
  public raiseAsList: any[] = [];
  public apiErrorMsg: string = '';
  private submitSubscription?: Subscription;
  private raiseAsSubscription?: Subscription;

  constructor() {
    this.buildForm();
  }

  private buildForm(): void {
    this.alertForm = new FormGroup({
      waybill: new FormControl(''),
      customerName: new FormControl(''),
      origin: new FormControl(''),
      destination: new FormControl(''),
      currentLocation: new FormControl(''),
      raiseAs: new FormControl(null, Validators.required),
      remarks: new FormControl('', [Validators.required, Validators.pattern(/\S/)]),
    });
  }

  ngOnDestroy(): void {
    if (this.submitSubscription) {
      this.submitSubscription.unsubscribe();
    }
    if (this.raiseAsSubscription) {
      this.raiseAsSubscription.unsubscribe();
    }
  }

  public open(shipment: any, fallbackCustomerName: string = ''): void {
    this.selectedShipment = shipment;
    this.fallbackCustomerName = fallbackCustomerName;
    this.buildForm();
    this.alertForm.patchValue({
      waybill: shipment?.Waybill || '--',
      customerName: shipment?.CustomerName || fallbackCustomerName || '--',
      origin: shipment?.Origin || '--',
      destination: shipment?.Destination || '--',
      currentLocation: shipment?.CurrentLocation || '--',
      raiseAs: null,
      remarks: '',
    });
    this.isSubmitting = false;
    this.apiErrorMsg = '';
    this.isOpen = true;
    this.getRaiseAsList();
  }

  public close(): void {
    if (this.submitSubscription) {
      this.submitSubscription.unsubscribe();
    }
    if (this.raiseAsSubscription) {
      this.raiseAsSubscription.unsubscribe();
    }
    this.isOpen = false;
    this.isSubmitting = false;
    this.isRaiseAsLoading = false;
    this.apiErrorMsg = '';
    this.selectedShipment = null;
    this.fallbackCustomerName = '';
    this.alertForm.reset();
  }

  public getRaiseAsList(): void {
    if (this.raiseAsSubscription) {
      this.raiseAsSubscription.unsubscribe();
    }

    const payload = {
      FilterJson: {
        ReportId: '406',
      },
    };

    this.isRaiseAsLoading = true;
    this.raiseAsSubscription = this.expenseGeneralService.getDynamicData(payload).subscribe({
      next: (response: any) => {
        this.isRaiseAsLoading = false;
        this.raiseAsList = response?.Table1 || [];
      },
      error: () => {
        this.isRaiseAsLoading = false;
        this.raiseAsList = [];
      },
    });
  }

  sendAlert(): void {
    if (this.alertForm.invalid) {
      this.alertForm.markAllAsTouched();
      return;
    }
    if (!this.selectedShipment || this.isSubmitting) return;

    const { raiseAs, remarks } = this.alertForm.getRawValue();
    const trimmedRemarks = (remarks || '').trim();

    const payload = {
      alertID: null,
      docketNo: this.alertForm.value.waybill || '',
      msgFlag: 'A',
      routedToLocation: '',
      userID: this.commonService.globalFilters?.UserID?.toString() || '',
      message: this.alertForm.value.remarks,
    };

    if (this.submitSubscription) {
      this.submitSubscription.unsubscribe();
    }

    this.apiErrorMsg = '';
    this.isSubmitting = true;
    this.submitSubscription = this.expenseGeneralService.alertSubmit(payload).subscribe({
      next: (response: any) => {
        this.isSubmitting = false;
        if (response?.isSuccess) {
          this.close();
          this.sweetAlertService.success(response?.msg || response?.message);
        } else {
          const errMsg = response?.msg || response?.message || 'Failed to send alert';
          this.apiErrorMsg = errMsg;
          this.sweetAlertService.error(errMsg);
        }
      },
      error: (error: any) => {
        this.isSubmitting = false;
        const errMsg = this.extractErrorMessage(error);
        this.apiErrorMsg = errMsg;
        this.sweetAlertService.error(errMsg);
      },
    });
  }

  private extractErrorMessage(error: any): string {
    const errObj = error?.error;
    if (errObj?.errors && typeof errObj.errors === 'object') {
      const msgs = Object.values(errObj.errors).flat().filter(Boolean);
      if (msgs.length > 0) {
        return msgs.join(' | ');
      }
    }
    return errObj?.message || errObj?.msg || errObj?.title || error?.msg || error?.message || 'Failed to send alert';
  }
}
