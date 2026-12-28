import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { ExpenseGeneralService } from '../../shared/services/expense-general.service';
import { SweetAlertService } from '../../shared/services/sweet-alert.service';
import { CommonService } from '../../shared/services/common.service';
import { RaiseAlertModal } from '../../shared/components/raise-alert-modal/raise-alert-modal';

export type EddBracketKey =
  | 'next72Plus'
  | 'next48To72'
  | 'next24To48'
  | 'next0To24'
  | 'breached0To24'
  | 'breached24To48'
  | 'breached48Plus';

export interface EddCustomerRow {
  customerCode?: string;
  customerName: string;
  next72Plus: number;
  next48To72: number;
  next24To48: number;
  next0To24: number;
  breached0To24: number;
  breached24To48: number;
  breached48Plus: number;
  totalUndelivered: number;
}

@Component({
  selector: 'app-edd-risk-tracker',
  standalone: true,
  imports: [CommonModule, FormsModule, RaiseAlertModal],
  templateUrl: './edd-risk-tracker.html',
  styleUrl: './edd-risk-tracker.scss',
})
export class EddRiskTracker implements OnInit, OnDestroy {
  @ViewChild('raiseAlertModal') raiseAlertModal!: RaiseAlertModal;
  constructor(
    public expenseGeneralService: ExpenseGeneralService,
    public sweetAlertService: SweetAlertService,
    public commonService:CommonService
  ) {}

  ngOnInit(): void {
    this.getEddRiskCount();
    this.getEddCustomerWiseData();
  }

  ngOnDestroy(): void {
    if (this.eddCountSubscription) {
      this.eddCountSubscription.unsubscribe();
    }
    if (this.customerWiseSubscription) {
      this.customerWiseSubscription.unsubscribe();
    }
    if (this.shipmentsSubscription) {
      this.shipmentsSubscription.unsubscribe();
    }
  }

  public selectedBracket: EddBracketKey | null = null;
  public eddSummary: any = {};
  public asOnDate: Date | string = new Date();
  public isCardsLoading: boolean = true;
  public isTableLoading: boolean = true;
  private eddCountSubscription?: Subscription;
  private customerWiseSubscription?: Subscription;
  private shipmentsSubscription?: Subscription;

  // Shipments slide-over drawer state
  public isDrawerOpen: boolean = false;
  public isShipmentsLoading: boolean = false;
  public isAllCustomersDrawer: boolean = false;
  public drawerCustomerName: string = '';
  public drawerSubtitle: string = '';
  public shipmentSearchText: string = '';
  public shipmentList: any[] = [];

  public customerRiskRows: EddCustomerRow[] = [];

  public get totals(): Record<EddBracketKey | 'totalUndelivered', number> {
    return this.customerRiskRows.reduce(
      (acc, row) => {
        acc.next72Plus += row.next72Plus;
        acc.next48To72 += row.next48To72;
        acc.next24To48 += row.next24To48;
        acc.next0To24 += row.next0To24;
        acc.breached0To24 += row.breached0To24;
        acc.breached24To48 += row.breached24To48;
        acc.breached48Plus += row.breached48Plus;
        acc.totalUndelivered += row.totalUndelivered;
        return acc;
      },
      {
        next72Plus: 0,
        next48To72: 0,
        next24To48: 0,
        next0To24: 0,
        breached0To24: 0,
        breached24To48: 0,
        breached48Plus: 0,
        totalUndelivered: 0,
      }
    );
  }

  public toggleBracket(key: EddBracketKey): void {
    this.selectedBracket = this.selectedBracket === key ? null : key;
  }

  public refreshEddRisk(): void {
    this.getEddRiskCount();
    this.getEddCustomerWiseData();
  }

  getEddRiskCount(): void {
    if (this.eddCountSubscription) {
      this.eddCountSubscription.unsubscribe();
    }

    const payload = {
      FilterJson: {
        ReportId: '405',
        UserId: this.commonService.globalFilters.UserID.toString(),
      },
    };

    this.isCardsLoading = true;
    this.eddCountSubscription = this.expenseGeneralService.getDynamicData(payload).subscribe({
      next: (response: any) => {
        this.isCardsLoading = false;
        if (response && response.Table1 && response.Table1.length > 0) {
          this.eddSummary = response.Table1[0];
          if (this.eddSummary?.AsOnDate) {
            this.asOnDate = this.eddSummary.AsOnDate;
          }
        } else {
          this.sweetAlertService.error('No EDD risk data available');
        }
      },
      error: (error: any) => {
        this.isCardsLoading = false;
        this.sweetAlertService.error(error?.error?.message || 'Failed to load EDD risk data');
      },
    });
  }

  getEddCustomerWiseData(): void {
    if (this.customerWiseSubscription) {
      this.customerWiseSubscription.unsubscribe();
    }

    const payload = {
      FilterJson: {
        ReportId: '405',
        UserId: this.commonService.globalFilters.UserID.toString(),
        QueryType: 'CustomerWise',
      },
    };

    this.isTableLoading = true;
    this.customerWiseSubscription = this.expenseGeneralService.getDynamicData(payload).subscribe({
      next: (response: any) => {
        this.isTableLoading = false;
        if (response && response.Table1 && response.Table1.length > 0) {
          this.customerRiskRows = response.Table1.map((item: any) => ({
            customerCode: item.CustomerCode || '',
            customerName: item.CustomerName || '--',
            next72Plus: item.EddNext_72Plus ?? 0,
            next48To72: item.EddNext_48_72 ?? 0,
            next24To48: item.EddNext_24_48 ?? 0,
            next0To24: item.EddNext_0_24 ?? 0,
            breached0To24: item.EddBreached_0_24 ?? 0,
            breached24To48: item.EddBreached_24_48 ?? 0,
            breached48Plus: item.EddBreached_48Plus ?? 0,
            totalUndelivered: item.TotalUndelivered ?? 0,
          }));
        } else {
          this.customerRiskRows = [];
        }
      },
      error: (error: any) => {
        this.isTableLoading = false;
        this.customerRiskRows = [];
        this.sweetAlertService.error(error?.error?.message || 'Failed to load customer-wise EDD risk data');
      },
    });
  }

  public get filteredShipments(): any[] {
    const q = this.shipmentSearchText.trim().toLowerCase();
    if (!q) return this.shipmentList;
    return this.shipmentList.filter(
      (s) =>
        (s.Waybill || '').toString().toLowerCase().includes(q) ||
        (s.CustomerName || '').toString().toLowerCase().includes(q) ||
        (s.Origin || '').toString().toLowerCase().includes(q) ||
        (s.Destination || '').toString().toLowerCase().includes(q) ||
        (s.CurrentLocation || '').toString().toLowerCase().includes(q) ||
        (s.StockType || '').toString().toLowerCase().includes(q)
    );
  }

  public openShipmentsDrawer(row: EddCustomerRow | null, subtitle: string, bucket: number | null = null): void {
    if (this.shipmentsSubscription) {
      this.shipmentsSubscription.unsubscribe();
    }

    this.isAllCustomersDrawer = !row;
    this.drawerCustomerName = row ? row.customerName : 'All Customers';
    this.drawerSubtitle = subtitle;
    this.shipmentSearchText = '';
    this.shipmentList = [];
    this.isDrawerOpen = true;
    this.isShipmentsLoading = true;

    const filterJson: any = {
      ReportId: '405',
      UserId: this.commonService.globalFilters.UserID.toString(),
      QueryType: 'Shipments',
    };

    if (row?.customerCode) {
      filterJson.CustomerCode = row.customerCode;
    }
    if (bucket !== null && bucket !== undefined) {
      filterJson.Bucket = bucket;
    }

    const payload = {
      FilterJson: filterJson,
    };

    this.shipmentsSubscription = this.expenseGeneralService.getDynamicData(payload).subscribe({
      next: (response: any) => {
        this.isShipmentsLoading = false;
        this.shipmentList = response?.Table1 || [];
      },
      error: (error: any) => {
        this.isShipmentsLoading = false;
        this.shipmentList = [];
        this.sweetAlertService.error(error?.error?.message || 'Failed to load shipments');
      },
    });
  }

  public closeDrawer(): void {
    if (this.shipmentsSubscription) {
      this.shipmentsSubscription.unsubscribe();
    }
    this.isDrawerOpen = false;
  }

  public openRaiseAlertModal(item: any): void {
    this.raiseAlertModal.open(item, this.drawerCustomerName);
  }

  public get drawerStats(): { totalPkgs: number; totalWeightKg: number; overdueCount: number } {
    return this.filteredShipments.reduce(
      (acc, item) => {
        acc.totalPkgs += Number(item?.Packages ?? 0);
        acc.totalWeightKg += Number(item?.WeightKg ?? 0);
        if (this.formatTimeToEdd(item?.EDD).isOverdue) {
          acc.overdueCount += 1;
        }
        return acc;
      },
      { totalPkgs: 0, totalWeightKg: 0, overdueCount: 0 }
    );
  }

  public getStockBadgeClass(stockType: string): string {
    const s = (stockType || '').toLowerCase();
    if (s.includes('transhipment')) return 'stage-transhipment';
    if (s.includes('delivery')) return 'stage-delivery';
    if (s.includes('booking')) return 'stage-booking';
    return 'stage-default';
  }

  public formatWeight(kg: any): string {
    if (kg === null || kg === undefined) return '—';
    return Number(kg).toLocaleString('en-IN') + ' kg';
  }

  public formatAgeInStage(item: any): string {
    const hours = Number(item?.AgeInStageHours ?? 0);
    const days = Number(item?.AgeInStageDays ?? 0);
    if (hours >= 48 && days > 0) {
      return `${days} days`;
    }
    return `${Math.round(hours)} hrs`;
  }

  public formatTimeToEdd(eddStr: string | null): { text: string; isOverdue: boolean } {
    if (!eddStr) return { text: '—', isOverdue: false };
    const eddTime = new Date(eddStr).getTime();
    if (isNaN(eddTime)) return { text: '—', isOverdue: false };

    const diffMs = eddTime - Date.now();
    const diffHours = diffMs / (1000 * 60 * 60);
    const absHours = Math.abs(diffHours);

    if (diffMs >= 0) {
      if (absHours < 24) {
        return { text: `${Math.round(absHours)} hrs to EDD`, isOverdue: false };
      }
      const days = (absHours / 24).toFixed(1);
      return { text: `${days} days to EDD`, isOverdue: false };
    } else {
      if (absHours < 24) {
        return { text: `${Math.round(absHours)} hrs overdue`, isOverdue: true };
      }
      const days = (absHours / 24).toFixed(1);
      return { text: `${days} days overdue`, isOverdue: true };
    }
  }
}
