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

  get hasCustomerServiceDeskRights(): boolean {
    const userId = (
      this.commonService.globalFilters?.UserID ||
      this.identityService.getLoggedUserId() ||
      localStorage.getItem('userId') ||
      ''
    )
      .toString()
      .trim();
    return userId === '2807' || userId === '4528' || userId === 'CYGNUSTEAM' ||  userId === '3673'|| userId === '4151';
  }

  ngOnInit(): void {
    this.isSFMMasters = JSON.parse(localStorage.getItem('ISSFMMASTER') || '{}');
    const loginUser = JSON.parse(localStorage.getItem('loginUser') || '{}');
    const designation =
      this.identityService.getdesignationName() || loginUser?.designation || '';
    this.isCustomerSupport =
      designation.toString().trim().toUpperCase() === 'CUSTOMER SUPPORT';
  }
}
