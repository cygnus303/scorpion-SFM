import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

export interface CsdMetricCard {
  title: string;
  value: string | number;
  subtitle: string;
  icon?: string;
  isRupee?: boolean;
  theme: 'blue' | 'green' | 'amber' | 'orange' | 'red' | 'teal';
}

export interface CsdBreakdownCard {
  title: string;
  icon: string;
  theme: 'teal' | 'blue' | 'green' | 'amber' | 'orange' | 'red';
  items: { count: number; label: string }[];
}

export interface SlaPerformanceRow {
  customerName: string;
  onTimeEarly: number;
  late: number;
  actualSla: string;
  targetSla: string;
  achievement: string;
  actualVsTarget: string;
  status: 'achieved' | 'missed' | 'na';
  review: string;
}

@Component({
  selector: 'app-csd-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './csd-dashboard.html',
  styleUrl: './csd-dashboard.scss',
})
export class CsdDashboard {
  public topSummaryCards: CsdMetricCard[] = [
    {
      title: 'No. of Customers',
      value: 15,
      subtitle: 'As on 04 Dec 2026',
      icon: 'ri-group-line',
      theme: 'blue',
    },
    {
      title: 'Target / Total Sales',
      value: '₹62,07,772',
      subtitle: 'Target ₹67,18,971',
      isRupee: true,
      theme: 'green',
    },
    {
      title: 'Total Outstanding',
      value: '₹4,45,371',
      subtitle: 'Unpaid invoice value',
      isRupee: true,
      theme: 'amber',
    },
    {
      title: 'On Time / Early',
      value: 1,
      subtitle: 'Delivered within EDD',
      icon: 'ri-checkbox-circle-line',
      theme: 'green',
    },
    {
      title: 'Late Deliveries',
      value: 0,
      subtitle: 'Delivered after EDD',
      icon: 'ri-line-chart-line',
      theme: 'orange',
    },
    {
      title: 'SLA %',
      value: '100.0%',
      subtitle: 'On time ÷ delivered',
      icon: 'ri-focus-2-line',
      theme: 'blue',
    },
  ];

  public serviceBreakdownCards: CsdBreakdownCard[] = [
    {
      title: 'PRQ Status',
      icon: 'ri-stack-line',
      theme: 'teal',
      items: [
        { count: 0, label: 'Generated' },
        { count: 0, label: 'Assigned' },
        { count: 0, label: 'In-Progress' },
        { count: 0, label: 'Cancelled' },
      ],
    },
    {
      title: 'Appointment Deliveries',
      icon: 'ri-calendar-event-line',
      theme: 'blue',
      items: [
        { count: 15, label: 'Today' },
        { count: 15, label: 'Tomorrow' },
        { count: 15, label: 'Day After' },
        { count: 15, label: 'Failed' },
      ],
    },
  ];

  public meetingsCard: CsdMetricCard = {
    title: 'Meetings Held',
    value: 6,
    subtitle: 'Customer meetings in selected period',
    icon: 'ri-phone-line',
    theme: 'red',
  };

  public communicationCards: CsdMetricCard[] = [
    {
      title: 'Complaints',
      value: 0,
      subtitle: 'Complaint tickets',
      icon: 'ri-chat-3-line',
      theme: 'red',
    },
    {
      title: 'Escalated Complaints',
      value: 1,
      subtitle: 'Priority escalations',
      icon: 'ri-error-warning-line',
      theme: 'red',
    },
    {
      title: 'Enquiry Tickets',
      value: 2,
      subtitle: 'Open and resolved enquiries',
      icon: 'ri-coupon-3-line',
      theme: 'blue',
    },
    {
      title: 'Unread Alerts & Notifications',
      value: 0,
      subtitle: '0 Alerts · 0 Notifications',
      icon: 'ri-notification-3-line',
      theme: 'amber',
    },
  ];

  public slaPerformanceList: SlaPerformanceRow[] = [
    {
      customerName: 'Bharat Textiles Ltd',
      onTimeEarly: 0,
      late: 0,
      actualSla: 'N/A',
      targetSla: '85.0%',
      achievement: 'N/A',
      actualVsTarget: 'N/A',
      status: 'na',
      review: '',
    },
    {
      customerName: 'Coastal Marine Exports',
      onTimeEarly: 0,
      late: 0,
      actualSla: 'N/A',
      targetSla: '85.0%',
      achievement: 'N/A',
      actualVsTarget: 'N/A',
      status: 'na',
      review: '',
    },
    {
      customerName: 'Deccan Pharma Distributors',
      onTimeEarly: 0,
      late: 0,
      actualSla: 'N/A',
      targetSla: '85.0%',
      achievement: 'N/A',
      actualVsTarget: 'N/A',
      status: 'na',
      review: '',
    },
    {
      customerName: 'Ganesh Enterprises',
      onTimeEarly: 0,
      late: 0,
      actualSla: 'N/A',
      targetSla: '85.0%',
      achievement: 'N/A',
      actualVsTarget: 'N/A',
      status: 'na',
      review: '',
    },
    {
      customerName: 'Ganga Auto Components',
      onTimeEarly: 0,
      late: 0,
      actualSla: 'N/A',
      targetSla: '85.0%',
      achievement: 'N/A',
      actualVsTarget: 'N/A',
      status: 'na',
      review: '',
    },
    {
      customerName: 'Himalaya Foods International',
      onTimeEarly: 0,
      late: 0,
      actualSla: 'N/A',
      targetSla: '85.0%',
      achievement: 'N/A',
      actualVsTarget: 'N/A',
      status: 'na',
      review: '',
    },
    {
      customerName: 'Kaveri Agro Exports',
      onTimeEarly: 0,
      late: 0,
      actualSla: 'N/A',
      targetSla: '85.0%',
      achievement: 'N/A',
      actualVsTarget: 'N/A',
      status: 'na',
      review: '',
    },
    {
      customerName: 'Lotus Electronics Pvt Ltd',
      onTimeEarly: 1,
      late: 0,
      actualSla: '100.0%',
      targetSla: '85.0%',
      achievement: '117.6%',
      actualVsTarget: '+15.0 pts',
      status: 'achieved',
      review: 'Target achieved',
    },
    {
      customerName: 'Malabar Spices Co.',
      onTimeEarly: 0,
      late: 0,
      actualSla: 'N/A',
      targetSla: '85.0%',
      achievement: 'N/A',
      actualVsTarget: 'N/A',
      status: 'na',
      review: '',
    },
  ];
}
