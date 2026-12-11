import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  Output,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { InputTextModule } from "primeng/inputtext";
import { DropdownModule } from "primeng/dropdown";
import { ButtonModule } from "primeng/button";
import { OverlayPanelModule } from "primeng/overlaypanel";
import {
  Subject,
  Subscription,
  debounceTime,
  distinctUntilChanged,
} from "rxjs";

export interface FilterState<T = boolean> {
  search: string;
  active: T | null;
}

@Component({
  selector: "app-table-filter",
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    InputTextModule,
    DropdownModule,
    ButtonModule,
    OverlayPanelModule,
  ],
  templateUrl: "./table-filter.component.html",
  styleUrls: ["./table-filter.component.scss"],
})
export class TableFilterComponent<T = boolean> implements OnDestroy {
  @Input() placeholder = "Pesquisar...";
  @Input() showStatus = true;

  @Output() filterChange = new EventEmitter<FilterState<T>>();

  searchTerm = "";
  selectedStatus: T | null = null;

  @Input() statusOptions: { label: string; value: T | null }[] = [
    { label: "Todos os Status", value: null },
    { label: "Ativos", value: true as T },
    { label: "Inativos", value: false as T },
  ];

  private searchSubject = new Subject<string>();
  private searchSubscription: Subscription;

  constructor() {
    // Configura o debounce aqui para não repetir nas páginas
    this.searchSubscription = this.searchSubject
      .pipe(debounceTime(500), distinctUntilChanged())
      .subscribe(() => {
        this.emitFilter();
      });
  }

  onSearchChange(term: string): void {
    this.searchSubject.next(term);
  }

  clearFilters(): void {
    this.selectedStatus = null;
    this.emitFilter();
  }

  // Método unificado que emite o estado atual
  emitFilter(): void {
    this.filterChange.emit({
      search: this.searchTerm,
      active: this.selectedStatus,
    });
  }

  ngOnDestroy(): void {
    this.searchSubscription.unsubscribe();
  }
}
