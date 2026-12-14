import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

export interface EddRiskCard {
  key: EddBracketKey;
  title: string;
  count: number;
  subtitle: string;
  icon: string;
  theme: 'green' | 'blue' | 'amber' | 'orange' | 'peach' | 'red' | 'rose';
}

export type EddBracketKey =
  | 'next72Plus'
  | 'next48To72'
  | 'next24To48'
  | 'next0To24'
  | 'breached0To24'
  | 'breached24To48'
  | 'breached48Plus';

export interface EddCustomerRow {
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
  imports: [CommonModule],
  templateUrl: './edd-risk-tracker.html',
  styleUrl: './edd-risk-tracker.scss',
})
export class EddRiskTracker {
  public asOnDate: Date = new Date();
  public selectedBracket: EddBracketKey | null = null;

  public riskCards: EddRiskCard[] = [
    {
      key: 'next72Plus',
      title: '72+ hrs · Safe',
      count: 117,
      subtitle: 'Click to view shipments',
      icon: 'ri-shield-check-line',
      theme: 'green',
    },
    {
      key: 'next48To72',
      title: '48–72 hrs · Moderate',
      count: 47,
      subtitle: 'Click to view shipments',
      icon: 'ri-line-chart-line',
      theme: 'blue',
    },
    {
      key: 'next24To48',
      title: '24–48 hrs · Attention',
      count: 30,
      subtitle: 'Click to view shipments',
      icon: 'ri-time-line',
      theme: 'amber',
    },
    {
      key: 'next0To24',
      title: '0–24 hrs · Focus',
      count: 46,
      subtitle: 'Click to view shipments',
      icon: 'ri-timer-line',
      theme: 'orange',
    },
    {
      key: 'breached0To24',
      title: '0–24 hrs breached',
      count: 14,
      subtitle: 'Click to view shipments',
      icon: 'ri-alert-line',
      theme: 'peach',
    },
    {
      key: 'breached24To48',
      title: '24–48 hrs overdue',
      count: 0,
      subtitle: 'Click to view shipments',
      icon: 'ri-error-warning-line',
      theme: 'red',
    },
    {
      key: 'breached48Plus',
      title: '48+ hrs at risk',
      count: 0,
      subtitle: 'Click to view shipments',
      icon: 'ri-arrow-right-up-line',
      theme: 'rose',
    },
  ];

  public customerRiskRows: EddCustomerRow[] = [
    { customerName: 'Bharat Textiles Ltd', next72Plus: 11, next48To72: 2, next24To48: 1, next0To24: 4, breached0To24: 2, breached24To48: 0, breached48Plus: 0, totalUndelivered: 20 },
    { customerName: 'Coastal Marine Exports', next72Plus: 4, next48To72: 4, next24To48: 1, next0To24: 7, breached0To24: 0, breached24To48: 0, breached48Plus: 0, totalUndelivered: 16 },
    { customerName: 'Deccan Pharma Distributors', next72Plus: 8, next48To72: 8, next24To48: 1, next0To24: 2, breached0To24: 3, breached24To48: 0, breached48Plus: 0, totalUndelivered: 22 },
    { customerName: 'Ganesh Enterprises', next72Plus: 18, next48To72: 1, next24To48: 1, next0To24: 2, breached0To24: 0, breached24To48: 0, breached48Plus: 0, totalUndelivered: 22 },
    { customerName: 'Ganga Auto Components', next72Plus: 10, next48To72: 4, next24To48: 2, next0To24: 3, breached0To24: 0, breached24To48: 0, breached48Plus: 0, totalUndelivered: 19 },
    { customerName: 'Himalaya Foods International', next72Plus: 6, next48To72: 5, next24To48: 1, next0To24: 4, breached0To24: 0, breached24To48: 0, breached48Plus: 0, totalUndelivered: 16 },
    { customerName: 'Kaveri Agro Exports', next72Plus: 7, next48To72: 1, next24To48: 4, next0To24: 3, breached0To24: 2, breached24To48: 0, breached48Plus: 0, totalUndelivered: 17 },
    { customerName: 'Lotus Electronics Pvt Ltd', next72Plus: 7, next48To72: 2, next24To48: 4, next0To24: 2, breached0To24: 0, breached24To48: 0, breached48Plus: 0, totalUndelivered: 15 },
    { customerName: 'Malabar Spices Co.', next72Plus: 8, next48To72: 0, next24To48: 3, next0To24: 4, breached0To24: 0, breached24To48: 0, breached48Plus: 0, totalUndelivered: 15 },
    { customerName: 'Nandini Dairy Products', next72Plus: 5, next48To72: 2, next24To48: 3, next0To24: 4, breached0To24: 2, breached24To48: 0, breached48Plus: 0, totalUndelivered: 16 },
    { customerName: 'Rajdhani Furnitures', next72Plus: 7, next48To72: 4, next24To48: 1, next0To24: 3, breached0To24: 1, breached24To48: 0, breached48Plus: 0, totalUndelivered: 16 },
    { customerName: 'Shree Balaji Steels', next72Plus: 5, next48To72: 6, next24To48: 1, next0To24: 2, breached0To24: 0, breached24To48: 0, breached48Plus: 0, totalUndelivered: 14 },
    { customerName: 'Sunrise Traders Pvt Ltd', next72Plus: 6, next48To72: 5, next24To48: 2, next0To24: 2, breached0To24: 1, breached24To48: 0, breached48Plus: 0, totalUndelivered: 16 },
    { customerName: 'Vaishnavi Packaging Ind.', next72Plus: 8, next48To72: 1, next24To48: 1, next0To24: 2, breached0To24: 2, breached24To48: 0, breached48Plus: 0, totalUndelivered: 14 },
    { customerName: 'Zenith Chemicals Ltd', next72Plus: 7, next48To72: 2, next24To48: 4, next0To24: 2, breached0To24: 1, breached24To48: 0, breached48Plus: 0, totalUndelivered: 16 },
  ];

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
}
