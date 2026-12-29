import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subject, Subscription, takeUntil } from 'rxjs';
import { CommonService } from '../../shared/services/common.service';
import { ExpenseGeneralService } from '../../shared/services/expense-general.service';
import { IdentityService } from '../../shared/services/identity.service';
import { SweetAlertService } from '../../shared/services/sweet-alert.service';
import { RaiseAlertModal } from '../../shared/components/raise-alert-modal/raise-alert-modal';

@Component({
  selector: 'app-csd-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RaiseAlertModal],
  templateUrl: './csd-dashboard.html',
  styleUrl: './csd-dashboard.scss',
})
export class CsdDashboard implements OnInit, OnDestroy {
  public dashboardData: any = {};
  public isLoading: boolean = true;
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
  public selectedAlertRow: any = null;
  public replyMessage: string = '';
  public isSendingReply: boolean = false;
  public closingAlertId: any = null;
  @ViewChild('raiseAlertModal') raiseAlertModal!: RaiseAlertModal;
  public isDeliveryDrawerOpen: boolean = false;
  public drawerCustomerName: string = '';
  public drawerSubtitle: string = '';
  public deliverySearchText: string = '';
  public deliveryShipments: any[] = [];
  private destroy$ = new Subject<void>();
  private apiSubscription?: Subscription;
  private customersSubscription?: Subscription;
  private replySubscription?: Subscription;
  private closeSubscription?: Subscription;

  constructor(
    private expenseGeneralService: ExpenseGeneralService,
    public commonService: CommonService,
    private identityService: IdentityService,
    private sweetAlertService: SweetAlertService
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
    this.replySubscription?.unsubscribe();
    this.closeSubscription?.unsubscribe();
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

  formatRs(val: any): string {
    if (val === null || val === undefined || val === '' || isNaN(Number(val))) return '₹0';
    return '₹' + Number(val).toLocaleString('en-IN');
  }

  get currentDateStr(): string {
    const today = new Date();
    const dd = today.getDate().toString().padStart(2, '0');
    const mm = (today.getMonth() + 1).toString().padStart(2, '0');
    return `${dd}/${mm}/${today.getFullYear()}`;
  }

  get cardKey(): string {
    const c = (this.activeCard || this.activeQueryType || '').toUpperCase();
    if (c === 'ENQUIRIES') return 'ENQUIRY';
    if (c === 'PENDINGDELIVERY') return 'PENDING';
    return c;
  }

  get detailMeta(): { eyebrow: string; title: string; footerLabel: string; totalCount: number } {
    const prqTitle =
      this.activeResult === 'CANCELLED'
        ? 'Cancelled PRQ'
        : this.activeResult === 'ASSIGNED'
        ? 'Assigned PRQ'
        : this.activeResult === 'INPROGRESS'
        ? 'In-Progress PRQ'
        : 'PRQ Generated';
    const apptDay =
      this.activeDay === 'TODAY'
        ? 'Today'
        : this.activeDay === 'TOMORROW'
        ? 'Tomorrow'
        : this.activeDay === 'DAYAFTER'
        ? 'Day After'
        : 'Failed';

    const map: Record<string, { eyebrow: string; title: string; footerLabel: string }> = {
      SALES: { eyebrow: 'TARGET / TOTAL SALES DETAIL', title: 'Target / Total Sales', footerLabel: 'Total Sales Records:' },
      OUTSTANDING: { eyebrow: 'OUTSTANDING DETAIL', title: 'Total Outstanding', footerLabel: 'Total Outstanding Records:' },
      ONTIME: { eyebrow: 'ON TIME / EARLY DETAIL', title: 'On Time / Early Deliveries', footerLabel: 'Total On Time / Early:' },
      LATE: { eyebrow: 'LATE DELIVERIES DETAIL', title: 'Late Deliveries', footerLabel: 'Total Late Deliveries:' },
      PENDING: { eyebrow: 'PENDING FOR DELIVERY DETAIL', title: 'Pending for Delivery', footerLabel: 'Total Pending Deliveries:' },
      SLA: { eyebrow: 'SLA % DETAIL', title: 'SLA %', footerLabel: 'Total SLA Records:' },
      PRQ: { eyebrow: 'PRQ DETAIL', title: prqTitle, footerLabel: 'Total PRQ:' },
      APPOINTMENT: {
        eyebrow: 'APPOINTMENT DELIVERIES DETAIL',
        title: `Appointment Deliveries (${apptDay})`,
        footerLabel: 'Total Appointments:',
      },
      MEETINGS: { eyebrow: 'MEETINGS DETAIL', title: 'Meetings Held', footerLabel: 'Total Meetings:' },
      COMPLAINTS: {
        eyebrow: 'COMPLAINTS DETAIL',
        title:
          this.activeResult === 'OPEN'
            ? 'Open Complaints'
            : this.activeResult === 'CLOSED'
            ? 'Closed Complaints'
            : this.activeResult === 'UPDATED'
            ? 'Updated Complaints'
            : this.activeResult === 'ESCALATED'
            ? 'Escalated Complaints'
            : 'Total Complaints',
        footerLabel: 'Total Complaints:',
      },
      ESCALATED: { eyebrow: 'ESCALATED COMPLAINTS DETAIL', title: 'Escalated Complaints', footerLabel: 'Total Escalated Complaints:' },
      ENQUIRY: { eyebrow: 'ENQUIRY TICKETS DETAIL', title: 'Open Enquiry Tickets', footerLabel: 'Total Enquiry Tickets:' },
      NOTIFICATIONS: { eyebrow: 'NOTIFICATIONS DETAIL', title: 'Unread Alerts & Notifications', footerLabel: 'Total Notifications:' },
    };

    const meta = map[this.cardKey] || {
      eyebrow: 'CUSTOMER-WISE DETAIL',
      title: 'Managed Customers',
      footerLabel: 'Total Customers:',
    };

    const totalCount =
      this.cardKey === 'ONTIME' || this.cardKey === 'LATE' || this.cardKey === 'PENDING'
        ? this.deliverySummaryRows.length
        : this.managedCustomersList.length;

    return { ...meta, totalCount };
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
    if (c.includes('OUTSTANDING') || c.includes('SALES')) {
      return true;
    }
    if (this.cardKey === 'OUTSTANDING') {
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

  formatColumnHeader(col: string): string {
    return (col || '')
      .replace(/_/g, ' ')
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
      .trim();
  }

  cleanText(val: any): string {
    return (val ?? '')
      .toString()
      .trim()
      .replace(/(&amp;|amp;)+/gi, '&')
      .replace(/&+/g, '&');
  }

  formatCellValue(val: any, col: string = ''): any {
    const colNormalized = (col || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (this.cardKey === 'OUTSTANDING' && colNormalized === 'ASONDATE') {
      const today = new Date();
      const dd = today.getDate().toString().padStart(2, '0');
      const mm = (today.getMonth() + 1).toString().padStart(2, '0');
      const yyyy = today.getFullYear();
      return `${dd}/${mm}/${yyyy}`;
    }
    if (val === null || val === undefined || val === '') {
      return '-';
    }
    const str = String(val).trim();
    const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/);
    if (isoMatch) {
      return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]}`;
    }
    const mmmMatch = str.match(
      /^(\d{1,2})[\s-]+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[\s-]+(\d{4})(?:.*)?$/i
    );
    if (mmmMatch) {
      const months: Record<string, string> = {
        JAN: '01',
        FEB: '02',
        MAR: '03',
        APR: '04',
        MAY: '05',
        JUN: '06',
        JUL: '07',
        AUG: '08',
        SEP: '09',
        OCT: '10',
        NOV: '11',
        DEC: '12',
      };
      return `${mmmMatch[1].padStart(2, '0')}/${months[mmmMatch[2].toUpperCase()]}/${mmmMatch[3]}`;
    }
    if (this.isCurrencyColumn(col) && !isNaN(Number(val))) {
      return '₹' + Number(val).toLocaleString('en-IN');
    }
    return typeof val === 'string' ? this.cleanText(val) : val;
  }

  openMomModal(row: any): void {
    const cleanedCust = this.cleanText(row?.CustomerName);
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

  getField(row: any, key: string): any {
    if (!row) return null;
    if (row[key] !== undefined) return row[key];
    const target = key.toUpperCase();
    const matchedKey = Object.keys(row).find((k) => k.toUpperCase() === target);
    return matchedKey ? row[matchedKey] : null;
  }

  isAlertClosed(row: any): boolean {
    return (this.getField(row, 'Status') || '').toString().trim().toUpperCase() === 'CLOSED';
  }

  isReplyRowOpen(row: any): boolean {
    if (!this.selectedAlertRow || !row) return false;
    const selectedId = this.getField(this.selectedAlertRow, 'AlertID');
    const rowId = this.getField(row, 'AlertID');
    return selectedId !== null && selectedId !== undefined && selectedId === rowId;
  }

  openReplyModal(row: any): void {
    if (this.isAlertClosed(row)) return;
    if (this.isReplyRowOpen(row)) {
      this.closeReplyModal();
      return;
    }
    this.selectedAlertRow = row;
    this.replyMessage = '';
  }

  closeReplyModal(): void {
    this.replySubscription?.unsubscribe();
    this.isSendingReply = false;
    this.selectedAlertRow = null;
    this.replyMessage = '';
  }

  sendAlertReply(): void {
    const text = this.replyMessage.trim();
    if (!text || !this.selectedAlertRow || this.isSendingReply) return;

    const alertId = this.getField(this.selectedAlertRow, 'AlertID');
    const payload = {
      alertID: alertId ?? null,
      docketNo: (this.getField(this.selectedAlertRow, 'Waybill') || '').toString(),
      msgFlag: null,
      userID: (this.commonService.globalFilters.UserID || this.identityService.getLoggedUserId() || '').toString(),
      message: text,
    };

    this.replySubscription?.unsubscribe();
    this.isSendingReply = true;
    this.replySubscription = this.expenseGeneralService.alertSubmit(payload).subscribe({
      next: (res: any) => {
        this.isSendingReply = false;
        if (res?.isSuccess) {
          this.closeReplyModal();
          this.sweetAlertService.success(res?.msg || res?.message || 'Reply sent successfully');
          this.getManagedCustomers('NOTIFICATIONS', 'NOTIFICATIONS');
          this.getDashboardData();
        } else {
          this.sweetAlertService.error(res?.msg || res?.message || 'Failed to send reply');
        }
      },
      error: (err: any) => {
        this.isSendingReply = false;
        this.sweetAlertService.error(err?.error?.message || err?.error?.msg || 'Failed to send reply');
      },
    });
  }

  closeNotificationAlert(row: any): void {
    const alertId = this.getField(row, 'AlertID');
    if (!alertId || this.isAlertClosed(row) || this.closingAlertId === alertId) return;

    this.closeSubscription?.unsubscribe();
    const payload = {
      FilterJson: {
        ReportId: '409',
        AlertID: String(alertId),
        UserID: (this.commonService.globalFilters.UserID || this.identityService.getLoggedUserId() || '').toString(),
      },
    };

    this.closingAlertId = alertId;
    this.closeSubscription = this.expenseGeneralService.getDynamicData(payload).subscribe({
      next: (res: any) => {
        this.closingAlertId = null;
        const rowRes = res?.Table1?.[0];
        const msg = rowRes?.Msg || rowRes?.Message || res?.msg || 'Alert closed successfully';
        if (rowRes?.isSuccess === false || res?.isSuccess === false) {
          this.sweetAlertService.error(msg);
          return;
        }
        this.sweetAlertService.success(msg);
        this.getManagedCustomers('NOTIFICATIONS', 'NOTIFICATIONS');
        this.getDashboardData();
      },
      error: (err: any) => {
        this.closingAlertId = null;
        this.sweetAlertService.error(err?.error?.message || err?.error?.msg || 'Failed to close alert');
      },
    });
  }

  get deliverySummaryRows(): any[] {
    const map = new Map<string, any>();
    for (const row of this.managedCustomersList) {
      const code = (row?.CustomerCode || '').toString().trim();
      const name = (row?.CustomerName || '').toString().trim();
      const key = code || name;
      if (!key) continue;
      if (!map.has(key)) {
        map.set(key, row);
      }
    }
    return Array.from(map.values());
  }

  openDeliveryDrawer(row: any): void {
    const code = (row?.CustomerCode || '').toString().trim();
    const custName = (row?.CustomerName || '').toString().trim();
    this.drawerCustomerName = code && custName ? `${code} : ${custName}` : custName || code || 'Customer';
    this.drawerSubtitle =
      this.cardKey === 'LATE'
        ? 'Late Deliveries'
        : this.cardKey === 'PENDING'
        ? 'Pending for Delivery'
        : 'On Time / Early';
    this.deliverySearchText = '';

    const matched = code
      ? this.managedCustomersList.filter((item) => (item?.CustomerCode || '').toString().trim() === code)
      : custName
      ? this.managedCustomersList.filter((item) => (item?.CustomerName || '').toString().trim() === custName)
      : [row];

    this.deliveryShipments = matched.length > 0 ? matched : [row];
    this.isDeliveryDrawerOpen = true;
  }

  closeDeliveryDrawer(): void {
    this.isDeliveryDrawerOpen = false;
    this.deliverySearchText = '';
  }

  get filteredDeliveryShipments(): any[] {
    const q = (this.deliverySearchText || '').trim().toLowerCase();
    if (!q) return this.deliveryShipments;
    return this.deliveryShipments.filter((s) =>
      [s?.Waybill, s?.Origin, s?.Destination, s?.CurrentLocation, s?.Result].some((val) =>
        (val ?? '').toString().toLowerCase().includes(q)
      )
    );
  }

  get deliveryDrawerStats(): { totalPkgs: number; totalWeight: number } {
    return this.filteredDeliveryShipments.reduce(
      (acc, item) => {
        acc.totalPkgs += Number(item?.Packages || 0);
        acc.totalWeight += Number(item?.Weight ?? item?.WeightKg ?? 0);
        return acc;
      },
      { totalPkgs: 0, totalWeight: 0 }
    );
  }

  formatShipmentWeight(item: any): string {
    const val = item?.Weight ?? item?.WeightKg;
    const num = Number(val);
    if (val === null || val === undefined || isNaN(num)) return '-';
    return `${num.toLocaleString('en-IN', { maximumFractionDigits: 2 })} kg`;
  }

  formatDeliveryAge(item: any): string {
    const hrs = Number(item?.AgeInStageHours);
    if (item?.AgeInStageHours !== null && item?.AgeInStageHours !== undefined && !isNaN(hrs)) {
      if (hrs < 24) return `${Math.round(hrs)} hrs`;
      const days = Number(item?.AgeInStageDays);
      return `${!isNaN(days) ? days.toFixed(1) : (hrs / 24).toFixed(1)} days`;
    }

    if (item?.BookingDate) {
      const startMs = new Date(item.BookingDate).getTime();
      const endMs = item.DeliveryDate ? new Date(item.DeliveryDate).getTime() : Date.now();
      if (!isNaN(startMs) && !isNaN(endMs)) {
        const diffHrs = Math.max(0, (endMs - startMs) / 3600000);
        if (diffHrs < 24) return `${Math.round(diffHrs)} hrs`;
        return `${(diffHrs / 24).toFixed(1)} days`;
      }
    }

    if (item?.DaysFromEdd !== null && item?.DaysFromEdd !== undefined && !isNaN(Number(item.DaysFromEdd))) {
      return `${Number(item.DaysFromEdd)} days`;
    }
    return '-';
  }

  formatTimeToEdd(eddStr: any): { text: string; isOverdue: boolean } {
    if (!eddStr) return { text: 'No EDD', isOverdue: false };
    const edd = new Date(eddStr);
    if (isNaN(edd.getTime())) return { text: '-', isOverdue: false };
    const diffDays = (edd.getTime() - Date.now()) / (1000 * 60 * 60 * 24);
    if (diffDays < 0) {
      return { text: `${Math.abs(diffDays).toFixed(1)}d overdue`, isOverdue: true };
    }
    return { text: `${diffDays.toFixed(1)} days to EDD`, isOverdue: false };
  }

  get complaintActorHeader(): string {
    if (this.cardKey === 'ENQUIRY') return 'ENQUIRY GENERATED BY';
    if (this.activeResult === 'UPDATED') return 'UPDATED BY';
    if (this.activeResult === 'CLOSED') return 'CLOSED BY';
    if (this.activeResult === 'ESCALATED' || this.cardKey === 'ESCALATED') return 'ESCALATED BY';
    return 'COMPLAINT GENERATED BY';
  }

  getComplaintActor(row: any): string {
    if (this.cardKey === 'ENQUIRY') {
      return row?.EnquiryGeneratedBy || row?.GeneratedBy || '-';
    }
    if (this.activeResult === 'UPDATED') {
      return row?.UpdatedBy || '-';
    }
    if (this.activeResult === 'CLOSED') {
      return row?.ClosedBy || '-';
    }
    if (this.activeResult === 'ESCALATED' || this.cardKey === 'ESCALATED') {
      return row?.EscalatedBy || '-';
    }
    return row?.GeneratedBy || '-';
  }

  openRaiseAlertModal(item: any): void {
    this.raiseAlertModal.open(item, this.drawerCustomerName);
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
