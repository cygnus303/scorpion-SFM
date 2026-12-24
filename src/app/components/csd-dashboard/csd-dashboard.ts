import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, Subscription, takeUntil } from 'rxjs';
import { CommonService } from '../../shared/services/common.service';
import { ExpenseGeneralService } from '../../shared/services/expense-general.service';
import { IdentityService } from '../../shared/services/identity.service';

@Component({
  selector: 'app-csd-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './csd-dashboard.html',
  styleUrl: './csd-dashboard.scss',
})
export class CsdDashboard implements OnInit, OnDestroy {
  public dashboardData: any = {};
  public isLoading: boolean = false;
  public showManagedCustomers: boolean = false;
  public activeQueryType: string = '';
  public activeCard: string = '';
  public activeResult: string = '';
  public activeDay: string = '';
  public managedCustomersList: any[] = [];
  public isCustomersLoading: boolean = false;
  public isMomModalOpen: boolean = false;
  public selectedMom: {
    customerCode: string;
    customerName: string;
    meetingDate: string;
    personMet: string;
    points: string[];
  } | null = null;
  private destroy$ = new Subject<void>();
  private apiSubscription?: Subscription;
  private customersSubscription?: Subscription;

  constructor(
    private expenseGeneralService: ExpenseGeneralService,
    public commonService: CommonService,
    private identityService: IdentityService
  ) {}

  ngOnInit(): void {
    this.commonService.filterChanged$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.getDashboardData();
      if (this.showManagedCustomers) {
        this.getManagedCustomers(this.activeQueryType, this.activeCard, this.activeResult, this.activeDay);
      }
    });
  }

  ngOnDestroy(): void {
    if (this.apiSubscription) {this.apiSubscription.unsubscribe()}
    if (this.customersSubscription) {this.customersSubscription.unsubscribe()}
    this.destroy$.next();
    this.destroy$.complete();
  }

  formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const [day, month, year] = dateStr.split('/');
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  };

  formatAmount(val: any): string {
    return '₹' + Math.round(Number(val || 0)).toLocaleString('en-IN');
  }

  getDashboardData() {
    const payload = {
      FilterJson: {
        ReportId: '404',
        FromDate: this.formatDate(this.commonService.globalFilters.startDate),
        ToDate: this.formatDate(this.commonService.globalFilters.endDate),
        UserId: (this.commonService.globalFilters.UserID || this.identityService.getLoggedUserId() || '').toString(),
        Period: 'CUSTOM',
        AsOnDate: new Date().toISOString().split('T')[0],
      },
    };

    if (this.apiSubscription) {this.apiSubscription.unsubscribe()}

    this.isLoading = true;
    this.apiSubscription = this.expenseGeneralService.getDynamicData(payload).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.dashboardData = res?.Table1?.[0] || {};
      },
      error: () => {
        this.isLoading = false;
        this.dashboardData = {};
      },
    });
  }

  closeManagedCustomers() {
    this.showManagedCustomers = false;
    this.activeQueryType = '';
    this.activeCard = '';
    this.activeResult = '';
    this.activeDay = '';
  }

  get detailColumns(): string[] {
    return this.managedCustomersList.length > 0 ? Object.keys(this.managedCustomersList[0]) : [];
  }

  get cardKey(): string {
    const c = (this.activeCard || '').toUpperCase();
    return c === 'ENQUIRIES' ? 'ENQUIRY' : c;
  }

  getManagedCustomers(queryType: string = 'CustomerWise', card: string = '', result: string = '', day: string = '') {
    this.showManagedCustomers = true;
    this.activeQueryType = queryType;
    this.activeCard = card;
    this.activeResult = result;
    this.activeDay = day;
    const filterJson: any = {
      ReportId: '404',
      FromDate: this.formatDate(this.commonService.globalFilters.startDate),
      ToDate: this.formatDate(this.commonService.globalFilters.endDate),
      UserId: (this.commonService.globalFilters.UserID || this.identityService.getLoggedUserId() || '').toString(),
      Period: 'CUSTOM',
      AsOnDate: new Date().toISOString().split('T')[0],
      QueryType: queryType,
    };
    if (card) {
      filterJson.Card = card;
    }
    if (result) {
      filterJson.Result = result;
    }
    if (day) {
      filterJson.Day = day;
    }
    const payload = {
      FilterJson: filterJson,
    };

    if (this.customersSubscription) {this.customersSubscription.unsubscribe()}

    this.managedCustomersList = [];
    this.isCustomersLoading = true;
    this.customersSubscription = this.expenseGeneralService.getDynamicData(payload).subscribe({
      next: (res: any) => {
        this.isCustomersLoading = false;
        this.managedCustomersList = res?.Table1 || [];
      },
      error: () => {
        this.isCustomersLoading = false;
        this.managedCustomersList = [];
      },
    });
  }

  isStatusColumn(col: string): boolean {
    const c = (col || '').toUpperCase();
    return c === 'STATUS' || c === 'ISACTIVE' || c === 'PORTFOLIOSTATUS';
  }

  isActiveStatus(val: any): boolean {
    if (val === true || val === 1) return true;
    const s = (val ?? '').toString().trim().toUpperCase();
    return s === 'ACTIVE' || s === 'TRUE' || s === '1' || s === 'Y';
  }

  isNonActiveStatus(val: any): boolean {
    if (val === false || val === 0) return true;
    const s = (val ?? '').toString().trim().toUpperCase();
    return s === 'NON-ACTIVE' || s === 'INACTIVE' || s === 'FALSE' || s === '0' || s === 'N';
  }

  isCurrencyColumn(col: string): boolean {
    const c = (col || '').toUpperCase();
    if (c.includes('OUTSTANDING')) {
      return true;
    }
    if (this.activeCard === 'OUTSTANDING') {
      return (
        c.includes('AMOUNT') ||
        c.includes('AMT') ||
        c.includes('BALANCE') ||
        c.includes('VALUE') ||
        c.includes('DUE') ||
        c.includes('UNPAID')
      );
    }
    return false;
  }

  formatCellValue(val: any, col: string = ''): any {
    if (val === null || val === undefined || val === '') {
      return '-';
    }
    const str = String(val).trim();
    const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/);
    if (isoMatch) {
      return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]}`;
    }
    if (this.isCurrencyColumn(col) && !isNaN(Number(val))) {
      return '₹' + Number(val).toLocaleString('en-IN');
    }
    return val;
  }

  openMomModal(row: any): void {
    const rawCust = (row?.CustomerName || '').toString().trim();
    const cleanedCust = rawCust.replace(/(&amp;|amp;)+/gi, '&').replace(/&+/g, '&');
    let customerCode = '';
    let customerName = cleanedCust || 'Minutes of Meeting';

    if (cleanedCust.includes(':')) {
      const parts = cleanedCust.split(':');
      customerCode = parts[0].trim();
      customerName = parts.slice(1).join(':').trim() || customerCode;
    }

    const rawMom = (row?.MOM || '').toString().trim();
    const points = rawMom
      ? rawMom
          .split(/,(?!\s)(?![^()]*\))/)
          .map((p: string) => p.trim())
          .filter(Boolean)
      : ['No minutes of meeting recorded.'];

    this.selectedMom = {
      customerCode,
      customerName,
      meetingDate: this.formatMomDate(row?.MeetingDate) || '-',
      personMet: (row?.PersonMet || '-').toString().trim(),
      points,
    };
    this.isMomModalOpen = true;
  }

  closeMomModal(): void {
    this.isMomModalOpen = false;
    this.selectedMom = null;
  }

  private formatMomDate(dateVal: string): string {
    if (!dateVal) return '';
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return dateVal;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const day = d.getDate().toString().padStart(2, '0');
    return `${day} ${months[d.getMonth()]} ${d.getFullYear()}`;
  }
}
