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
  public managedCustomersList: any[] = [];
  public isCustomersLoading: boolean = false;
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
  }

  getManagedCustomers(queryType: string = 'CustomerWise') {
    this.showManagedCustomers = true;
    this.activeQueryType = queryType;
    const payload = {
      FilterJson: {
        ReportId: '404',
        FromDate: this.formatDate(this.commonService.globalFilters.startDate),
        ToDate: this.formatDate(this.commonService.globalFilters.endDate),
        UserId: (this.commonService.globalFilters.UserID || this.identityService.getLoggedUserId() || '').toString(),
        Period: 'CUSTOM',
        AsOnDate: new Date().toISOString().split('T')[0],
        QueryType: queryType,
      },
    };

    if (this.customersSubscription) {this.customersSubscription.unsubscribe()}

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
}
