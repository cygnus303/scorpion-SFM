import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { Subscription } from 'rxjs';
import { CommonService } from '../../shared/services/common.service';
import { ExpenseGeneralService } from '../../shared/services/expense-general.service';
import { IdentityService } from '../../shared/services/identity.service';
import { SweetAlertService } from '../../shared/services/sweet-alert.service';

@Component({
  selector: 'app-alert-notification',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgSelectModule],
  templateUrl: './alert-notification.html',
  styleUrl: './alert-notification.scss',
})
export class AlertNotification implements OnInit, OnDestroy {
  public commonService = inject(CommonService);
  private expenseGeneralService = inject(ExpenseGeneralService);
  private identityService = inject(IdentityService);
  private sweetAlertService = inject(SweetAlertService);
  private submitSubscription?: Subscription;
  private inboxSubscription?: Subscription;
  private historySubscription?: Subscription;
  private replySubscription?: Subscription;
  private closeAlertSubscription?: Subscription;

  public viewerOptions: string[] = [
    'Ananya Sharma · Customer Service',
    'ABHILASH PAL · Customer Service',
    'AMIT K MORE · Customer Service',
    'Amit Suhas Dhatrak · Hub / Branch Manager',
    'Beenu Duggal · Customer Service',
    'Bhairavi Avinash Waghmare · Customer Service',
    'BISHWANATH JHA · Customer Service',
    'CS Administrator · Administrator',
    'Dharmnath Mandal · Hub / Branch Manager',
    'GEETANJALI VALI SAHU · Customer Service',
    'JYOTI JAGDISH SHUKLA · Customer Service',
    'KARAN NANU SAMRAT · Customer Service',
    'KHUSHI SACHIN KADAM · Customer Service',
    'Kundan Kumar Singh · Hub / Branch Manager',
    'Manisha Madhukar Natekar · Hub / Branch Manager',
    'Mitu Gupta · Customer Service',
    'MUDALIAR RAJASEKAR G · Customer Service',
    'MUKESH KUMAR · Customer Service',
    'NEHA JOSHI · Customer Service',
    'NEHA SINGH · Customer Service',
    'PALLAVI KOKITKAR · Customer Service',
  ];
  public selectedViewer: string = 'Ananya Sharma · Customer Service';
  public routeSuccessMessage: string = '';
  public routeErrorMessage: string = '';
  public isSubmitting: boolean = false;
  public isInboxLoading: boolean = false;
  public isHistoryLoading: boolean = false;
  public isReplySending: boolean = false;
  public isClosingAlert: boolean = false;

  public messageTypeOptions = [
    { label: 'Alert · Urgent action required', value: 'A' },
    { label: 'Notification · General update', value: 'N' },
  ];

  public routeForm!: FormGroup;
  public searchTerm: string = '';
  public replyText: string = '';

  public inboxList: any[] = [];
  public filteredInboxList: any[] = [];
  public conversationHistory: any[] = [];
  public selectedConversation: any = null;

  constructor() {
    this.buildForm();
  }

  private buildForm(): void {
    this.routeForm = new FormGroup({
      waybillNumber: new FormControl('', [Validators.required, Validators.pattern(/\S/)]),
      messageType: new FormControl('A', Validators.required),
      remarks: new FormControl('', [Validators.required, Validators.pattern(/\S/)]),
    });
  }

  ngOnInit(): void {
    if (this.commonService.users && this.commonService.users.length > 0) {
      const apiUsers = this.commonService.users.map((u: any) => {
        const cleanName = (u.name || '').includes(':') ? u.name.split(':').slice(1).join(':').trim() : u.name;
        return `${cleanName} · Customer Service`;
      });
      this.viewerOptions = Array.from(new Set([...this.viewerOptions, ...apiUsers]));
    }
    this.getInboxList();
  }

   get unreadCount(): number {
    let total = 0;
    for (const item of this.filteredInboxList) {
      total += Number(item.UnreadCount || 0);
    }
    return total;
  }

   onSearch(): void {
    const q = this.searchTerm.trim().toLowerCase();
    if (!q) {
      this.filteredInboxList = [...this.inboxList];
      return;
    }

    this.filteredInboxList = this.inboxList.filter((item: any) => {
      const typeText = item.MsgFlag === 'N' ? 'notification' : 'alert urgent alert';
      return (
        (item.DocketNo || '').toString().toLowerCase().includes(q) ||
        (item.CustomerName || '').toString().toLowerCase().includes(q) ||
        (item.Status || '').toString().toLowerCase().includes(q) ||
        typeText.includes(q)
      );
    });
  }

   onViewerChange(): void {
    this.selectedConversation = this.filteredInboxList.length > 0 ? this.filteredInboxList[0] : null;
    if (this.selectedConversation?.AlertID) {
      this.getAlertHistory(this.selectedConversation.AlertID);
    } else {
      this.conversationHistory = [];
    }
  }

   selectConversation(item: any): void {
    item.UnreadCount = 0;
    this.selectedConversation = item;
    this.getAlertHistory(item?.AlertID);
  }

   closeConversation(): void {
    this.selectedConversation = null;
    this.conversationHistory = [];
    this.historySubscription?.unsubscribe();
  }

   ngOnDestroy(): void {
    this.submitSubscription?.unsubscribe();
    this.inboxSubscription?.unsubscribe();
    this.historySubscription?.unsubscribe();
    this.replySubscription?.unsubscribe();
    this.closeAlertSubscription?.unsubscribe();
  }

   getInboxList(): void {
    if (this.inboxSubscription) {
      this.inboxSubscription.unsubscribe();
    }

    const payload = {
      FilterJson: {
        ReportId: '407',
        UserID: this.commonService.globalFilters?.UserID?.toString(),
      },
    };

    this.isInboxLoading = true;
    this.inboxSubscription = this.expenseGeneralService.getDynamicData(payload).subscribe({
      next: (response: any) => {
        this.isInboxLoading = false;
        this.inboxList = response?.Table1 || [];
        this.onSearch();
        const currentId = this.selectedConversation?.AlertID;
        this.selectedConversation =
          this.filteredInboxList.find((item: any) => item.AlertID === currentId) ||
          (this.filteredInboxList.length > 0 ? this.filteredInboxList[0] : null);
        if (this.selectedConversation?.AlertID) {
          this.getAlertHistory(this.selectedConversation.AlertID);
        } else {
          this.conversationHistory = [];
        }
      },
      error: (error: any) => {
        this.isInboxLoading = false;
        this.inboxList = [];
        this.filteredInboxList = [];
        this.selectedConversation = null;
        this.conversationHistory = [];
        this.sweetAlertService.error(this.extractErrorMessage(error));
      },
    });
  }

   getAlertHistory(alertId: any): void {
    if (!alertId) {
      this.conversationHistory = [];
      return;
    }

    if (this.historySubscription) {
      this.historySubscription.unsubscribe();
    }

    const payload = {
      FilterJson: {
        ReportId: '408',
        UserID: this.commonService.globalFilters?.UserID?.toString() || '',
        AlertID: String(alertId),
      },
    };

    this.isHistoryLoading = true;
    this.conversationHistory = [];
    this.historySubscription = this.expenseGeneralService.getDynamicData(payload).subscribe({
      next: (response: any) => {
        this.isHistoryLoading = false;
        this.conversationHistory = response?.Table1 || [];
      },
      error: (error: any) => {
        this.isHistoryLoading = false;
        this.conversationHistory = [];
        this.sweetAlertService.error(this.extractErrorMessage(error));
      },
    });
  }

   routeMessage(): void {
    if (this.routeForm.invalid) {
      this.routeForm.markAllAsTouched();
      return;
    }
    if (this.isSubmitting) return;

    this.routeSuccessMessage = '';
    this.routeErrorMessage = '';


    const payload = {
      alertID: null,
      docketNo: this.routeForm.value.waybillNumber,
      msgFlag:this.routeForm.value.messageType,
      userID: this.commonService.globalFilters?.UserID?.toString(),
      message: this.routeForm.value.remarks,
    };

    this.submitSubscription?.unsubscribe();
    this.isSubmitting = true;

    this.submitSubscription = this.expenseGeneralService.alertSubmit(payload).subscribe({
       next: (response: any) => {
        this.isSubmitting = false;
        if (response?.isSuccess) {
          this.sweetAlertService.success(response?.msg || response?.message);
          this.routeForm.reset({
            waybillNumber: '',
            messageType: 'A',
            remarks: '',
          });
          this.selectedConversation = response?.alertID ? { AlertID: response.alertID } : null;
          this.getInboxList();
        } else {
          const errMsg = response?.msg || response?.message || 'Failed to send alert';
          this.sweetAlertService.error(errMsg);
        }
      },
      error: (error: any) => {
        this.isSubmitting = false;
        const errMsg = this.extractErrorMessage(error);
        this.sweetAlertService.error(errMsg);
      },
    });
  }

   extractErrorMessage(error: any): string {
    const errBody = error?.error;
    if (errBody) {
      if (typeof errBody === 'string') return errBody;
      if (errBody.errors && typeof errBody.errors === 'object') {
        const messages = Object.values(errBody.errors)
          .flat()
          .filter((v) => typeof v === 'string' && v.trim().length > 0);
        if (messages.length > 0) return messages.join(' | ');
      }
      if (errBody.msg) return errBody.msg;
      if (errBody.message) return errBody.message;
      if (errBody.title) return errBody.title;
    }
    return error?.msg || error?.message || 'Failed to route message.';
  }

   sendReply(): void {
    const text = this.replyText.trim();
    if (
      !text ||
      !this.selectedConversation ||
      this.isReplySending ||
      (this.selectedConversation?.Status || '').toUpperCase() === 'CLOSED'
    ) {
      return;
    }

    if (this.replySubscription) {
      this.replySubscription.unsubscribe();
    }

    const payload = {
      alertID: this.selectedConversation.AlertID ?? null,
      docketNo: this.selectedConversation.DocketNo || '',
      msgFlag: null,
      userID: this.commonService.globalFilters?.UserID?.toString() || '',
      message: text,
    };

    this.isReplySending = true;
    this.replySubscription = this.expenseGeneralService.alertSubmit(payload).subscribe({
      next: (response: any) => {
        this.isReplySending = false;
        if (response?.isSuccess) {
          this.replyText = '';
          this.getInboxList();
        } else {
          const errMsg = response?.msg || response?.message || 'Failed to send reply';
          this.sweetAlertService.error(errMsg);
        }
      },
      error: (error: any) => {
        this.isReplySending = false;
        this.sweetAlertService.error(this.extractErrorMessage(error));
      },
    });
  }

  closeAlert(): void {
    if (
      !this.selectedConversation?.AlertID ||
      this.isClosingAlert ||
      (this.selectedConversation?.Status || '').toUpperCase() === 'CLOSED'
    ) {
      return;
    }

    if (this.closeAlertSubscription) {
      this.closeAlertSubscription.unsubscribe();
    }

    const payload = {
      FilterJson: {
        ReportId: '409',
        AlertID: String(this.selectedConversation.AlertID || ''),
        UserID: this.commonService.globalFilters?.UserID?.toString() || '',
      },
    };

    this.isClosingAlert = true;
    this.closeAlertSubscription = this.expenseGeneralService.getDynamicData(payload).subscribe({
      next: (response: any) => {
        this.isClosingAlert = false;
        const row = response?.Table1?.[0];
        const msg = row?.Msg || row?.Message || response?.msg || 'Alert closed successfully';
        if (row?.isSuccess === false || response?.isSuccess === false) {
          this.sweetAlertService.error(msg);
          return;
        }
        this.sweetAlertService.success(msg);
        this.getInboxList();
      },
      error: (error: any) => {
        this.isClosingAlert = false;
        this.sweetAlertService.error(this.extractErrorMessage(error));
      },
    });
  }

   refreshInbox(): void {
    this.searchTerm = '';
    this.getInboxList();
  }

   formatNow(): string {
    const d = new Date();
    const day = d.getDate().toString().padStart(2, '0');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const mon = months[d.getMonth()];
    const year = d.getFullYear();
    let hours = d.getHours();
    const ampm = hours >= 12 ? 'pm' : 'am';
    hours = hours % 12 || 12;
    const mins = d.getMinutes().toString().padStart(2, '0');
    return `${day} ${mon} ${year}, ${hours.toString().padStart(2, '0')}:${mins} ${ampm}`;
  }
}
