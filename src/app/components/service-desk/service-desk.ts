import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

export type ServiceDeskGroupKey =
  | 'booking'
  | 'transhipment'
  | 'delivery'
  | 'failed'
  | 'critical'
  | 'demurrage';

export interface ServiceDeskCard {
  key: ServiceDeskGroupKey;
  title: string;
  value: string | number;
  icon?: string;
  isRupee?: boolean;
  theme: 'blue' | 'teal' | 'amber' | 'orange' | 'red' | 'peach';
}

export interface StageAging {
  h0To24: number;
  h24To48: number;
  h48Plus: number;
  total: number;
}

export interface ServiceDeskCustomerRow {
  customerName: string;
  booking: StageAging;
  transhipment: StageAging;
  delivery: StageAging;
  failed: [number, number, number];
  critical: [number, number, number];
  unrealisedDemurrage: number;
}

@Component({
  selector: 'app-service-desk',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './service-desk.html',
  styleUrl: './service-desk.scss',
})
export class ServiceDesk {
  public selectedGroup: ServiceDeskGroupKey | null = null;

  public summaryCards: ServiceDeskCard[] = [
    {
      key: 'booking',
      title: 'Booking Stock',
      value: 98,
      icon: 'ri-building-2-line',
      theme: 'blue',
    },
    {
      key: 'transhipment',
      title: 'Transhipment',
      value: 77,
      icon: 'ri-truck-line',
      theme: 'teal',
    },
    {
      key: 'delivery',
      title: 'Delivery Stock',
      value: 79,
      icon: 'ri-box-3-line',
      theme: 'amber',
    },
    {
      key: 'failed',
      title: 'Failed',
      value: 44,
      icon: 'ri-alert-line',
      theme: 'orange',
    },
    {
      key: 'critical',
      title: 'Critical',
      value: 32,
      icon: 'ri-alert-line',
      theme: 'red',
    },
    {
      key: 'demurrage',
      title: 'Unrealised Demurrage',
      value: '₹9,38,235',
      isRupee: true,
      theme: 'peach',
    },
  ];

  public customerRows: ServiceDeskCustomerRow[] = [
    {
      customerName: 'Bharat Textiles Ltd',
      booking: { h0To24: 1, h24To48: 4, h48Plus: 1, total: 6 },
      transhipment: { h0To24: 2, h24To48: 1, h48Plus: 6, total: 9 },
      delivery: { h0To24: 1, h24To48: 1, h48Plus: 3, total: 5 },
      failed: [1, 1, 0],
      critical: [0, 1, 1],
      unrealisedDemurrage: 63078,
    },
    {
      customerName: 'Coastal Marine Exports',
      booking: { h0To24: 3, h24To48: 0, h48Plus: 2, total: 5 },
      transhipment: { h0To24: 2, h24To48: 2, h48Plus: 3, total: 7 },
      delivery: { h0To24: 0, h24To48: 0, h48Plus: 4, total: 4 },
      failed: [1, 0, 4],
      critical: [1, 1, 3],
      unrealisedDemurrage: 116007,
    },
    {
      customerName: 'Deccan Pharma Distributors',
      booking: { h0To24: 2, h24To48: 1, h48Plus: 4, total: 7 },
      transhipment: { h0To24: 3, h24To48: 2, h48Plus: 6, total: 11 },
      delivery: { h0To24: 0, h24To48: 0, h48Plus: 4, total: 4 },
      failed: [0, 0, 0],
      critical: [0, 1, 1],
      unrealisedDemurrage: 114459,
    },
    {
      customerName: 'Ganesh Enterprises',
      booking: { h0To24: 1, h24To48: 1, h48Plus: 8, total: 10 },
      transhipment: { h0To24: 2, h24To48: 1, h48Plus: 2, total: 5 },
      delivery: { h0To24: 1, h24To48: 0, h48Plus: 6, total: 7 },
      failed: [0, 1, 2],
      critical: [0, 0, 1],
      unrealisedDemurrage: 85052,
    },
    {
      customerName: 'Ganga Auto Components',
      booking: { h0To24: 4, h24To48: 1, h48Plus: 2, total: 7 },
      transhipment: { h0To24: 2, h24To48: 1, h48Plus: 2, total: 5 },
      delivery: { h0To24: 1, h24To48: 2, h48Plus: 4, total: 7 },
      failed: [0, 0, 4],
      critical: [1, 1, 0],
      unrealisedDemurrage: 59668,
    },
    {
      customerName: 'Himalaya Foods International',
      booking: { h0To24: 4, h24To48: 1, h48Plus: 2, total: 7 },
      transhipment: { h0To24: 0, h24To48: 2, h48Plus: 2, total: 4 },
      delivery: { h0To24: 3, h24To48: 0, h48Plus: 2, total: 5 },
      failed: [1, 2, 0],
      critical: [1, 1, 1],
      unrealisedDemurrage: 61005,
    },
    {
      customerName: 'Kaveri Agro Exports',
      booking: { h0To24: 0, h24To48: 1, h48Plus: 4, total: 5 },
      transhipment: { h0To24: 1, h24To48: 0, h48Plus: 5, total: 6 },
      delivery: { h0To24: 2, h24To48: 1, h48Plus: 3, total: 6 },
      failed: [2, 0, 3],
      critical: [0, 3, 0],
      unrealisedDemurrage: 46715,
    },
    {
      customerName: 'Lotus Electronics Pvt Ltd',
      booking: { h0To24: 2, h24To48: 0, h48Plus: 3, total: 5 },
      transhipment: { h0To24: 1, h24To48: 0, h48Plus: 3, total: 4 },
      delivery: { h0To24: 1, h24To48: 1, h48Plus: 4, total: 6 },
      failed: [0, 1, 1],
      critical: [2, 1, 1],
      unrealisedDemurrage: 145799,
    },
    {
      customerName: 'Malabar Spices Co.',
      booking: { h0To24: 1, h24To48: 1, h48Plus: 4, total: 6 },
      transhipment: { h0To24: 0, h24To48: 1, h48Plus: 4, total: 5 },
      delivery: { h0To24: 3, h24To48: 1, h48Plus: 0, total: 4 },
      failed: [0, 0, 0],
      critical: [1, 0, 0],
      unrealisedDemurrage: 7625,
    },
    {
      customerName: 'Nandini Dairy Products',
      booking: { h0To24: 4, h24To48: 1, h48Plus: 2, total: 7 },
      transhipment: { h0To24: 2, h24To48: 1, h48Plus: 2, total: 5 },
      delivery: { h0To24: 2, h24To48: 1, h48Plus: 1, total: 4 },
      failed: [1, 0, 0],
      critical: [1, 0, 0],
      unrealisedDemurrage: 11757,
    },
    {
      customerName: 'Rajdhani Furnitures',
      booking: { h0To24: 0, h24To48: 0, h48Plus: 6, total: 6 },
      transhipment: { h0To24: 1, h24To48: 4, h48Plus: 1, total: 6 },
      delivery: { h0To24: 0, h24To48: 0, h48Plus: 4, total: 4 },
      failed: [1, 0, 1],
      critical: [0, 0, 0],
      unrealisedDemurrage: 0,
    },
    {
      customerName: 'Shree Balaji Steels',
      booking: { h0To24: 3, h24To48: 1, h48Plus: 3, total: 7 },
      transhipment: { h0To24: 1, h24To48: 1, h48Plus: 1, total: 3 },
      delivery: { h0To24: 2, h24To48: 0, h48Plus: 2, total: 4 },
      failed: [1, 2, 3],
      critical: [0, 0, 0],
      unrealisedDemurrage: 0,
    },
    {
      customerName: 'Sunrise Traders Pvt Ltd',
      booking: { h0To24: 3, h24To48: 3, h48Plus: 5, total: 11 },
      transhipment: { h0To24: 1, h24To48: 1, h48Plus: 0, total: 2 },
      delivery: { h0To24: 1, h24To48: 0, h48Plus: 2, total: 3 },
      failed: [1, 0, 5],
      critical: [1, 3, 0],
      unrealisedDemurrage: 141495,
    },
    {
      customerName: 'Vaishnavi Packaging Ind.',
      booking: { h0To24: 3, h24To48: 0, h48Plus: 3, total: 6 },
      transhipment: { h0To24: 0, h24To48: 0, h48Plus: 0, total: 0 },
      delivery: { h0To24: 3, h24To48: 0, h48Plus: 5, total: 8 },
      failed: [1, 0, 3],
      critical: [0, 2, 1],
      unrealisedDemurrage: 71381,
    },
    {
      customerName: 'Zenith Chemicals Ltd',
      booking: { h0To24: 1, h24To48: 1, h48Plus: 1, total: 3 },
      transhipment: { h0To24: 2, h24To48: 1, h48Plus: 2, total: 5 },
      delivery: { h0To24: 3, h24To48: 2, h48Plus: 3, total: 8 },
      failed: [0, 1, 0],
      critical: [1, 0, 0],
      unrealisedDemurrage: 14194,
    },
  ];

  public get totals() {
    return this.customerRows.reduce(
      (acc, row) => {
        acc.booking += row.booking.total;
        acc.transhipment += row.transhipment.total;
        acc.delivery += row.delivery.total;
        acc.failed += row.failed[0] + row.failed[1] + row.failed[2];
        acc.critical += row.critical[0] + row.critical[1] + row.critical[2];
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

  public toggleGroup(key: ServiceDeskGroupKey): void {
    this.selectedGroup = this.selectedGroup === key ? null : key;
  }
}
