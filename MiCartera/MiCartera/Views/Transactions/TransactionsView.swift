import SwiftData
import SwiftUI

struct TransactionsView: View {
    @Environment(\.modelContext) private var modelContext
    @Query(sort: \Transaction.date, order: .reverse) private var allTransactions: [Transaction]
    @Query(sort: \Category.sortOrder) private var categories: [Category]

    @Binding var selectedMonth: Date
    let onQuickAdd: () -> Void

    @AppStorage("selectedCurrencyCode") private var currencyCode = CurrencyFormatter.defaultCurrencyCode

    @State private var searchText = ""
    @State private var selectedTypeFilter: TransactionType? = nil
    @State private var selectedCategoryID: UUID? = nil
    @State private var editingTransaction: Transaction? = nil

    private var monthTransactions: [Transaction] {
        allTransactions.filter { $0.date.isSameMonth(as: selectedMonth) }
    }

    private var filteredTransactions: [Transaction] {
        monthTransactions.filter { tx in
            if let typeFilter = selectedTypeFilter, tx.type != typeFilter {
                return false
            }
            if let catID = selectedCategoryID, tx.category?.id != catID {
                return false
            }
            if !searchText.trimmingCharacters(in: .whitespaces).isEmpty {
                let query = searchText.lowercased()
                let matchesTitle = tx.title.lowercased().contains(query)
                let matchesCategory = tx.category?.name.lowercased().contains(query) ?? false
                let matchesNote = tx.note.lowercased().contains(query)
                if !matchesTitle && !matchesCategory && !matchesNote {
                    return false
                }
            }
            return true
        }
    }

    private var groupedByDay: [(day: Date, items: [Transaction])] {
        let calendar = Calendar.current
        let dict = Dictionary(grouping: filteredTransactions) { calendar.startOfDay(for: $0.date) }
        return dict.keys.sorted(by: >).map { day in
            (day: day, items: dict[day] ?? [])
        }
    }

    private var filteredIncome: Double {
        filteredTransactions.filter { $0.type == .income }.reduce(0) { $0 + $1.amount }
    }

    private var filteredExpenses: Double {
        filteredTransactions.filter { $0.type == .expense }.reduce(0) { $0 + $1.amount }
    }

    var body: some View {
        NavigationStack {
            List {
                Section {
                    MonthSelectorView(selectedMonth: $selectedMonth)
                        .listRowInsets(EdgeInsets(top: 10, leading: 16, bottom: 10, trailing: 16))
                        .listRowBackground(Color.clear)

                    HStack(spacing: 12) {
                        MiniMetricPill(
                            title: "Ingresos",
                            value: CurrencyFormatter.format(filteredIncome, currencyCode: currencyCode),
                            color: .appIncome
                        )
                        MiniMetricPill(
                            title: "Gastos",
                            value: CurrencyFormatter.format(filteredExpenses, currencyCode: currencyCode),
                            color: .appExpense
                        )
                    }
                    .listRowInsets(EdgeInsets(top: 0, leading: 16, bottom: 8, trailing: 16))
                    .listRowBackground(Color.clear)

                    filterChipsRow
                        .listRowInsets(EdgeInsets(top: 4, leading: 0, bottom: 8, trailing: 0))
                        .listRowBackground(Color.clear)
                }

                if groupedByDay.isEmpty {
                    Section {
                        EmptyStateView(
                            icon: "tray",
                            title: "Sin movimientos",
                            message: searchText.isEmpty && selectedTypeFilter == nil && selectedCategoryID == nil
                                ? "Añade tu primer ingreso o gasto en \(selectedMonth.spanishMonthYear)."
                                : "No hay movimientos que coincidan con los filtros actuales.",
                            buttonTitle: "Nuevo movimiento",
                            action: onQuickAdd
                        )
                    }
                    .listRowBackground(Color.clear)
                } else {
                    ForEach(groupedByDay, id: \.day) { group in
                        Section {
                            ForEach(group.items) { tx in
                                Button {
                                    editingTransaction = tx
                                } label: {
                                    TransactionRowView(transaction: tx)
                                }
                                .buttonStyle(.plain)
                                .swipeActions(edge: .trailing, allowsFullSwipe: true) {
                                    Button(role: .destructive) {
                                        deleteTransaction(tx)
                                    } label: {
                                        Label("Eliminar", systemImage: "trash")
                                    }
                                }
                            }
                        } header: {
                            HStack {
                                Text(group.day.spanishSectionDate)
                                Spacer()
                                let dayTotal = group.items.reduce(0.0) { $0 + $1.signedAmount }
                                Text(CurrencyFormatter.format(dayTotal, currencyCode: currencyCode, showSign: true))
                                    .font(.caption.weight(.semibold))
                                    .monospacedDigit()
                                    .foregroundStyle(dayTotal >= 0 ? Color.appIncome : Color.secondary)
                            }
                        }
                    }
                }
            }
            .listStyle(.insetGrouped)
            .navigationTitle("Movimientos")
            .searchable(text: $searchText, prompt: "Buscar concepto, categoría o nota")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button(action: onQuickAdd) {
                        Image(systemName: "plus.circle.fill")
                            .font(.title3)
                    }
                    .accessibilityLabel("Añadir movimiento")
                }
            }
            .sheet(item: $editingTransaction) { tx in
                AddEditTransactionView(transaction: tx)
            }
        }
    }

    private var filterChipsRow: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                FilterChip(
                    title: "Todos",
                    isSelected: selectedTypeFilter == nil && selectedCategoryID == nil
                ) {
                    selectedTypeFilter = nil
                    selectedCategoryID = nil
                }

                FilterChip(
                    title: "Gastos",
                    tint: .appExpense,
                    isSelected: selectedTypeFilter == .expense
                ) {
                    selectedTypeFilter = selectedTypeFilter == .expense ? nil : .expense
                }

                FilterChip(
                    title: "Ingresos",
                    tint: .appIncome,
                    isSelected: selectedTypeFilter == .income
                ) {
                    selectedTypeFilter = selectedTypeFilter == .income ? nil : .income
                }

                Menu {
                    Button {
                        selectedCategoryID = nil
                    } label: {
                        if selectedCategoryID == nil {
                            Label("Todas las categorías", systemImage: "checkmark")
                        } else {
                            Text("Todas las categorías")
                        }
                    }
                    Divider()
                    ForEach(categories) { category in
                        Button {
                            selectedCategoryID = category.id
                        } label: {
                            if selectedCategoryID == category.id {
                                Label(category.name, systemImage: "checkmark")
                            } else {
                                Label(category.name, systemImage: category.icon)
                            }
                        }
                    }
                } label: {
                    HStack(spacing: 4) {
                        Image(systemName: "line.3.horizontal.decrease.circle")
                        Text(selectedCategoryName ?? "Categoría")
                    }
                    .font(.caption.weight(.semibold))
                    .padding(.horizontal, 12)
                    .padding(.vertical, 7)
                    .background(selectedCategoryID != nil ? Color.accentColor : Color(.secondarySystemGroupedBackground), in: Capsule())
                    .foregroundStyle(selectedCategoryID != nil ? Color.white : Color.primary)
                }
            }
            .padding(.horizontal, 16)
        }
    }

    private var selectedCategoryName: String? {
        guard let id = selectedCategoryID else { return nil }
        return categories.first(where: { $0.id == id })?.name
    }

    private func deleteTransaction(_ transaction: Transaction) {
        withAnimation {
            modelContext.delete(transaction)
            try? modelContext.save()
        }
    }
}

private struct MiniMetricPill: View {
    let title: String
    let value: String
    let color: Color

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(title)
                .font(.caption)
                .foregroundStyle(.secondary)
            Text(value)
                .font(.subheadline.weight(.bold))
                .monospacedDigit()
                .foregroundStyle(color)
                .lineLimit(1)
                .minimumScaleFactor(0.8)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.horizontal, 14)
        .padding(.vertical, 10)
        .background(Color(.secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }
}

private struct FilterChip: View {
    let title: String
    var tint: Color = .accentColor
    let isSelected: Bool
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Text(title)
                .font(.caption.weight(.semibold))
                .padding(.horizontal, 12)
                .padding(.vertical, 7)
                .background(isSelected ? tint : Color(.secondarySystemGroupedBackground), in: Capsule())
                .foregroundStyle(isSelected ? Color.white : Color.primary)
        }
        .buttonStyle(.plain)
    }
}
