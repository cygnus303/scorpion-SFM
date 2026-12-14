import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

export interface AwbMessageItem {
  sender: string;
  role: string;
  timestamp: string;
  text: string;
}

export interface AlertConversation {
  id: string;
  awbNo: string;
  customerName: string;
  typeLabel: string;
  messageType: 'Alert' | 'Notification';
  status: 'Open' | 'Replied' | 'Closed';
  timestamp: string;
  unread: boolean;
  messages: AwbMessageItem[];
}

@Component({
  selector: 'app-alert-notification',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './alert-notification.html',
  styleUrl: './alert-notification.scss',
})
export class AlertNotification {
  public waybillNumber: string = '';
  public messageType: 'Alert' | 'Notification' = 'Alert';
  public remarks: string = '';
  public searchTerm: string = '';
  public replyText: string = '';

  public conversations: AlertConversation[] = [
    {
      id: '1',
      awbNo: 'WB000015',
      customerName: 'Bharat Textiles Ltd',
      typeLabel: 'Urgent Alert',
      messageType: 'Alert',
      status: 'Open',
      timestamp: '05 Dec 2026, 04:34 pm',
      unread: false,
      messages: [
        {
          sender: 'Ananya Sharma',
          role: 'Customer Service',
          timestamp: '05 Dec 2026, 04:34 pm',
          text: "heloo dude how's u",
        },
      ],
    },
    {
      id: '2',
      awbNo: 'WB000001',
      customerName: 'Bharat Textiles Ltd',
      typeLabel: 'Urgent Alert',
      messageType: 'Alert',
      status: 'Open',
      timestamp: '05 Dec 2026, 03:44 pm',
      unread: false,
      messages: [
        {
          sender: 'Ananya Sharma',
          role: 'Customer Service',
          timestamp: '05 Dec 2026, 03:44 pm',
          text: 'Please prioritize pickup verification and confirm delivery ETA.',
        },
      ],
    },
    {
      id: '3',
      awbNo: 'WB000001',
      customerName: 'Bharat Textiles Ltd',
      typeLabel: 'Urgent Alert',
      messageType: 'Alert',
      status: 'Open',
      timestamp: '05 Dec 2026, 01:40 pm',
      unread: false,
      messages: [
        {
          sender: 'Ananya Sharma',
          role: 'Customer Service',
          timestamp: '05 Dec 2026, 01:40 pm',
          text: 'EDD breach risk flagged at transhipment hub.',
        },
      ],
    },
  ];

  public selectedConversation: AlertConversation | null = this.conversations[0];

  public get unreadCount(): number {
    return this.conversations.filter((c) => c.unread).length;
  }

  public get filteredConversations(): AlertConversation[] {
    const q = this.searchTerm.trim().toLowerCase();
    if (!q) return this.conversations;
    return this.conversations.filter(
      (c) =>
        c.awbNo.toLowerCase().includes(q) ||
        c.customerName.toLowerCase().includes(q) ||
        c.typeLabel.toLowerCase().includes(q) ||
        c.status.toLowerCase().includes(q)
    );
  }

  public selectConversation(conv: AlertConversation): void {
    conv.unread = false;
    this.selectedConversation = conv;
  }

  public closeConversation(): void {
    this.selectedConversation = null;
  }

  public routeMessage(): void {
    const awb = this.waybillNumber.trim().toUpperCase();
    const text = this.remarks.trim();
    if (!awb || !text) return;

    const nowLabel = this.formatNow();
    const newConv: AlertConversation = {
      id: Date.now().toString(),
      awbNo: awb,
      customerName: 'Bharat Textiles Ltd',
      typeLabel: this.messageType === 'Alert' ? 'Urgent Alert' : 'Notification',
      messageType: this.messageType,
      status: 'Open',
      timestamp: nowLabel,
      unread: false,
      messages: [
        {
          sender: 'Customer Service',
          role: 'Sender',
          timestamp: nowLabel,
          text,
        },
      ],
    };

    this.conversations = [newConv, ...this.conversations];
    this.selectedConversation = newConv;
    this.waybillNumber = '';
    this.remarks = '';
  }

  public sendReply(): void {
    const text = this.replyText.trim();
    if (!text || !this.selectedConversation) return;

    const nowLabel = this.formatNow();
    this.selectedConversation.messages.push({
      sender: 'You',
      role: 'Customer Service',
      timestamp: nowLabel,
      text,
    });
    this.selectedConversation.status = 'Replied';
    this.replyText = '';
  }

  public refreshInbox(): void {
    this.searchTerm = '';
    if (!this.selectedConversation && this.conversations.length > 0) {
      this.selectedConversation = this.conversations[0];
    }
  }

  private formatNow(): string {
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
