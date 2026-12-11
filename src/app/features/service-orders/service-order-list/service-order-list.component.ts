import { Component, OnInit, signal } from "@angular/core";
import { CommonModule, CurrencyPipe, DatePipe } from "@angular/common";
import { RouterLink } from "@angular/router";
import { TableModule } from "primeng/table";
import { ButtonModule } from "primeng/button";
import { TagModule } from "primeng/tag";
import { ToastModule } from "primeng/toast";
import { TooltipModule } from "primeng/tooltip";
import { ConfirmDialogModule } from "primeng/confirmdialog";
import { ConfirmationService, MessageService } from "primeng/api";
import {
  FilterState,
  TableFilterComponent,
} from "@shared/components/table-filter/table-filter.component";
import { TableActionsComponent } from "@shared/components/table-actions/table-actions.component";
import {
  ServiceOrderService,
  ServiceOrder,
  ServiceOrderStatus,
} from "../../../core/services/service-order.service";
import { Page } from "@shared/types/Page";
import { Severity } from "@shared/types/Severity";
import { TableLazyLoadEvent } from "primeng/table";

@Component({
  selector: "app-service-order-list",
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    TableModule,
    ButtonModule,
    TagModule,
    ToastModule,
    TooltipModule,
    ConfirmDialogModule,
    CurrencyPipe,
    DatePipe,
    TableFilterComponent,
    TableActionsComponent,
  ],
  providers: [ConfirmationService, MessageService],
  templateUrl: "./service-order-list.component.html",
})
export class ServiceOrderListComponent implements OnInit {
  orders = signal<ServiceOrder[]>([]);
  loading = signal(false);
  totalRecords = signal(0);

  currentFilter: FilterState<ServiceOrderStatus> = { search: "", active: null };
  selectedStatus: ServiceOrderStatus | null = null;

  statusOptions: { label: string; value: ServiceOrderStatus | null }[] = [
    { label: "Todos os Status", value: null },
    { label: "Abertas", value: "OPEN" },
    { label: "Em Andamento", value: "IN_PROGRESS" },
    { label: "Aguardando Peças", value: "WAITING_PARTS" },
    { label: "Concluídas", value: "COMPLETED" },
    { label: "Canceladas", value: "CANCELLED" },
  ];

  constructor(
    private serviceOrderService: ServiceOrderService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
  ) {}

  ngOnInit(): void {
    this.loadOrders({ first: 0, rows: 20 });
  }

  onFilter(filter: FilterState<ServiceOrderStatus>): void {
    this.currentFilter = filter;
    this.selectedStatus = filter.active;
    this.loadOrders({ first: 0, rows: 20 });
  }

  loadOrders(event: TableLazyLoadEvent): void {
    this.loading.set(true);
    const rows = event.rows ?? 20;
    const page = (event.first ?? 0) / rows;
    this.serviceOrderService
      .findAll(page, rows, this.currentFilter.search, this.selectedStatus)
      .subscribe({
        next: (response: Page<ServiceOrder>) => {
          this.orders.set(response.content);
          this.totalRecords.set(response.totalElements);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.messageService.add({
            severity: "error",
            summary: "Erro",
            detail: "Não foi possível carregar as ordens de serviço",
          });
        },
      });
  }

  confirmCancel(order: ServiceOrder): void {
    this.confirmationService.confirm({
      message: `Deseja realmente cancelar a OS #${order.id}?`,
      header: "Cancelar Ordem de Serviço",
      icon: "pi pi-exclamation-triangle",
      acceptLabel: "Sim, cancelar",
      rejectLabel: "Não",
      accept: () => this.cancelOrder(order),
    });
  }

  cancelOrder(order: ServiceOrder): void {
    this.serviceOrderService.changeStatus(order.id!, "CANCELLED").subscribe({
      next: () => {
        this.messageService.add({
          severity: "success",
          summary: "Sucesso",
          detail: "OS cancelada com sucesso",
        });
        this.loadOrders({ first: 0, rows: 20 });
      },
      error: (err) => {
        this.messageService.add({
          severity: "error",
          summary: "Erro",
          detail: err.error?.message || "Não foi possível cancelar a OS",
        });
      },
    });
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      OPEN: "Aberta",
      IN_PROGRESS: "Em Andamento",
      WAITING_PARTS: "Aguard. Peças",
      COMPLETED: "Concluída",
      CANCELLED: "Cancelada",
    };
    return labels[status] || status;
  }

  getStatusSeverity(status: string): Severity {
    const severities: Record<string, Severity> = {
      OPEN: "info",
      IN_PROGRESS: "warning",
      WAITING_PARTS: "warning",
      COMPLETED: "success",
      CANCELLED: "danger",
    };
    return severities[status] || "info";
  }

  canCancel(order: ServiceOrder): boolean {
    return order.status !== "COMPLETED" && order.status !== "CANCELLED";
  }
}
