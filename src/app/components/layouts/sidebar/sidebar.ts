import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonService } from '../../../shared/services/common.service';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { HeaderService } from '../../../shared/services/header.service';
import { IdentityService } from '../../../shared/services/identity.service';

@Component({
  selector: 'app-sidebar',
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  public isSFMMasters: any;
  public isCustomerSupport: boolean = false;
  public commonService = inject(CommonService);
  public headerService = inject(HeaderService);
  private identityService = inject(IdentityService);

  toggleSidebar() {
    this.commonService.toggleSidebar();
  }

  onMenuClick(menuKey: string) {
    this.headerService.updateHeaderFromMenu(menuKey);
  }

  ngOnInit(): void {
    this.isSFMMasters = JSON.parse(localStorage.getItem('ISSFMMASTER') || '{}');
    const loginUser = JSON.parse(localStorage.getItem('loginUser') || '{}');
    const roleId = (
      loginUser?.roleId ??
      loginUser?.RoleId ??
      this.isSFMMasters?.roleId ??
      this.isSFMMasters?.RoleId ??
      ''
    )
      .toString()
      .trim()
      .toUpperCase();
    const userId = (
      this.commonService.globalFilters?.UserID ||
      this.identityService.getLoggedUserId() ||
      loginUser?.userId ||
      loginUser?.UserId ||
      ''
    )
      .toString()
      .trim()
      .toUpperCase();
    const allowedUserIds = ['2807', '4151', 'CYGUSTEAM', 'CYGNUSTEAM', '3673'];
    this.isCustomerSupport =
      roleId === '20' || roleId === 'N93' || allowedUserIds.includes(userId);
  }
}
