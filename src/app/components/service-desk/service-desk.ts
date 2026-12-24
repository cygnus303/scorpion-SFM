import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { ExpenseGeneralService } from '../../shared/services/expense-general.service';
import { SweetAlertService } from '../../shared/services/sweet-alert.service';
import { CommonService } from '../../shared/services/common.service';
import { RaiseAlertModal } from '../../shared/components/raise-alert-modal/raise-alert-modal';

export type ServiceDeskGroupKey =
  | 'booking'
  | 'transhipment'
  | 'delivery'
  | 'failed'
  | 'critical'
  | 'demurrage';

export interface StageAging {
  h0To24: number;
  h24To48: number;
  h48Plus: number;
  total: number;
}

export interface ServiceDeskCustomerRow {
  customerCode?: string;
  customerName: string;
  booking: StageAging;
  transhipment: StageAging;
  delivery: StageAging;
  failed: [number, number, number];
  failedTotal: number;
  critical: [number, number, number];
  criticalTotal: number;
  unrealisedDemurrage: number;
}

@Component({
  selector: 'app-service-desk',
  standalone: true,
  imports: [CommonModule, FormsModule, RaiseAlertModal],
  templateUrl: './service-desk.html',
  styleUrl: './service-desk.scss',
})
export class ServiceDesk implements OnInit, OnDestroy {
  @ViewChild('raiseAlertModal') raiseAlertModal!: RaiseAlertModal;
  constructor(public expenseGeneralService: ExpenseGeneralService, public sweetAlertService: SweetAlertService,public commonService:CommonService) {}

  ngOnInit(): void {
    this.getServiceCount();
    this.getCustomerWiseData();
  }

  ngOnDestroy(): void {
    if (this.serviceCountSubscription) {
      this.serviceCountSubscription.unsubscribe();
    }
    if (this.customerWiseSubscription) {
      this.customerWiseSubscription.unsubscribe();
    }
    if (this.shipmentsSubscription) {
      this.shipmentsSubscription.unsubscribe();
    }
  }

  public selectedGroup: ServiceDeskGroupKey | null = null;
  public serviceCount: any = {};
  public isCardsLoading: boolean = true;
  public isTableLoading: boolean = true;
  private serviceCountSubscription?: Subscription;
  private customerWiseSubscription?: Subscription;
  private shipmentsSubscription?: Subscription;

  // Shipments slide-over drawer state
  public isDrawerOpen: boolean = false;
  public isShipmentsLoading: boolean = false;
  public drawerCustomerName: string = '';
  public drawerSubtitle: string = '';
  public shipmentSearchText: string = '';
  public shipmentList: any[] = [];

  public customerRows: ServiceDeskCustomerRow[] = [];

  public get totals() {
    return this.customerRows.reduce(
      (acc, row) => {
        acc.booking += row.booking.total;
        acc.transhipment += row.transhipment.total;
        acc.delivery += row.delivery.total;
        acc.failed += row.failedTotal;
        acc.critical += row.criticalTotal;
        acc.demurrage += row.unrealisedDemurrage;
        return acc;
      },
      { booking: 0, transhipment: 0, delivery: 0, failed: 0, critical: 0, demurrage: 0 }
    );
  }

  public formatInr(amount: number): string {
    if (!amount) return '—';
    return '₹' + amount.toLocaleString('en-IN');
  }

  public formatCardInr(amount: any): string {
    return '₹' + Number(amount ?? 0).toLocaleString('en-IN');
  }

  public toggleGroup(key: ServiceDeskGroupKey): void {
    this.selectedGroup = this.selectedGroup === key ? null : key;
  }

  public refreshServiceDesk(): void {
    this.getServiceCount();
    this.getCustomerWiseData();
  }

  getServiceCount(): void {
    if (this.serviceCountSubscription) {
      this.serviceCountSubscription.unsubscribe();
    }

    const payload = {
      FilterJson: {
        "ReportId": '403',
        "UserId": this.commonService.globalFilters.UserID.toString(),
        "QueryType":"Tiles"
      },
    };

    this.isCardsLoading = true;
    this.serviceCountSubscription = this.expenseGeneralService.getDynamicData(payload).subscribe({
      next: (response: any) => {
        this.isCardsLoading = false;
        if (response && response.Table1 && response.Table1.length > 0) {
          this.serviceCount = response.Table1[0];
        } else {
          this.sweetAlertService.error('No service count data available');
        }
      },
      error: (error: any) => {
        this.isCardsLoading = false;
        this.sweetAlertService.error(error?.error?.message || 'Failed to load service count');
      },
    });
  }

  getCustomerWiseData(): void {
    if (this.customerWiseSubscription) {
      this.customerWiseSubscription.unsubscribe();
    }

    const payload = {
      FilterJson: {
        ReportId: '403',
        UserId: this.commonService.globalFilters.UserID.toString(),
        QueryType: 'CustomerWise',
      },
    };

    this.isTableLoading = true;
    this.customerWiseSubscription = this.expenseGeneralService.getDynamicData(payload).subscribe({
      next: (response: any) => {
        this.isTableLoading = false;
        if (response && response.Table1 && response.Table1.length > 0) {
          this.customerRows = response.Table1.map((item: any) => ({
            customerCode: item.CustomerCode || '',
            customerName: item.CustomerName || '--',
            booking: {
              h0To24: item.Bkg_0_24H ?? 0,
              h24To48: item.Bkg_24_48H ?? 0,
              h48Plus: item.Bkg_Above48H ?? 0,
              total: item.Bkg_Total ?? 0,
            },
            transhipment: {
              h0To24: item.Trn_0_24H ?? 0,
              h24To48: item.Trn_24_48H ?? 0,
              h48Plus: item.Trn_Above48H ?? 0,
              total: item.Trn_Total ?? 0,
            },
            delivery: {
              h0To24: item.Dly_0_24H ?? 0,
              h24To48: item.Dly_24_48H ?? 0,
              h48Plus: item.Dly_Above48H ?? 0,
              total: item.Dly_Total ?? 0,
            },
            failed: [
              item.Fail_0_24H ?? 0,
              item.Fail_24_48H ?? 0,
              item.Fail_48H_7D ?? 0,
            ],
            failedTotal: item.Fail_Total ?? ((item.Fail_0_24H ?? 0) + (item.Fail_24_48H ?? 0) + (item.Fail_48H_7D ?? 0)),
            critical: [
              item.Crit_7_15D ?? 0,
              item.Crit_15_30D ?? 0,
              item.Crit_Above30D ?? 0,
            ],
            criticalTotal: item.Crit_Total ?? ((item.Crit_7_15D ?? 0) + (item.Crit_15_30D ?? 0) + (item.Crit_Above30D ?? 0)),
            unrealisedDemurrage: item.UnrealisedDemurrage ?? 0,
          }));
        } else {
          this.customerRows = [];
        }
      },
      error: (error: any) => {
        this.isTableLoading = false;
        this.customerRows = [];
        this.sweetAlertService.error(error?.error?.message || 'Failed to load customer-wise data');
      },
    });
  }

  public get filteredShipments(): any[] {
    const q = this.shipmentSearchText.trim().toLowerCase();
    if (!q) return this.shipmentList;
    return this.shipmentList.filter(
      (s) =>
        (s.Waybill || '').toString().toLowerCase().includes(q) ||
        (s.Origin || '').toString().toLowerCase().includes(q) ||
        (s.Destination || '').toString().toLowerCase().includes(q) ||
        (s.CurrentLocation || '').toString().toLowerCase().includes(q) ||
        (s.StockType || '').toString().toLowerCase().includes(q)
    );
  }

  public getFailedLabel(index: number): string {
    const labels = ['Failed Deliveries · 0-24 Hours', 'Failed Deliveries · 24-48 Hours', 'Failed Deliveries · 48h-7d'];
    return labels[index] || 'Failed Deliveries';
  }

  public getCriticalLabel(index: number): string {
    const labels = ['Critical Failed · 7-15 Days', 'Critical Failed · 15-30 Days', 'Critical Failed · 30+ Days'];
    return labels[index] || 'Critical Failed';
  }

  public openShipmentsDrawer(row: ServiceDeskCustomerRow, section: string, bucket: number | null, subtitle: string): void {
    if (this.shipmentsSubscription) {
      this.shipmentsSubscription.unsubscribe();
    }

    this.drawerCustomerName = row.customerName;
    this.drawerSubtitle = subtitle;
    this.shipmentSearchText = '';
    this.shipmentList = [];
    this.isDrawerOpen = true;
    this.isShipmentsLoading = true;

    const payload: any = {
      FilterJson: {
        ReportId: '403',
        UserId: this.commonService.globalFilters.UserID.toString(),
        QueryType: 'SHIPMENTS',
        CustomerCode: row.customerCode || '',
        Section: section,
        Bucket: bucket ?? '',
      },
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
