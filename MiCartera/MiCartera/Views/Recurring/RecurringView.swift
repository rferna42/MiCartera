import SwiftData
import SwiftUI

struct RecurringView: View {
    @Environment(\.modelContext) private var modelContext
    @Query(sort: \RecurringTransaction.nextDueDate) private var items: [RecurringTransaction]
    @AppStorage("selectedCurrencyCode") private var currencyCode = CurrencyFormatter.defaultCurrencyCode

    @State private var showingAdd = false
    @State private var editingItem: RecurringTransaction? = nil
    @State private var recordedToast: String? = nil

    private var activeExpenses: [RecurringTransaction] {
        items.filter { $0.isActive && $0.type == .expense }
    }

    private var activeIncomes: [RecurringTransaction] {
        items.filter { $0.isActive && $0.type == .income }
    }

    private var inactiveItems: [RecurringTransaction] {
        items.filter { !$0.isActive }
    }

    private var subscriptionsMonthly: Double {
        activeExpenses.filter { $0.isSubscription }.reduce(0) { $0 + $1.monthlyEquivalent }
    }

    private var totalFixedExpensesMonthly: Double {
        activeExpenses.reduce(0) { $0 + $1.monthlyEquivalent }
    }

    private var totalFixedIncomesMonthly: Double {
        activeIncomes.reduce(0) { $0 + $1.monthlyEquivalent }
    }

    var body: some View {
        NavigationStack {
            List {
                if !items.isEmpty {
                    Section {
                        VStack(spacing: 14) {
                            HStack {
                                VStack(alignment: .leading, spacing: 4) {
                                    Text("Compromiso fijo mensual")
                                        .font(.subheadline)
                                        .foregroundStyle(.secondary)
                                    Text(CurrencyFormatter.format(totalFixedExpensesMonthly, currencyCode: currencyCode))
                                        .font(.title.bold())
                                        .monospacedDigit()
                                }
                                Spacer()
                                VStack(alignment: .trailing, spacing: 4) {
                                    Text("Anual estimado")
                                        .font(.caption)
                                        .foregroundStyle(.secondary)
                                    Text(CurrencyFormatter.formatCompact(totalFixedExpensesMonthly * 12, currencyCode: currencyCode))
                                        .font(.subheadline.weight(.bold))
                                        .monospacedDigit()
                                        .foregroundStyle(Color.appExpense)
                                }
                            }

                            Divider()

                            HStack {
                                Label {
                                    Text("Suscripciones: \(CurrencyFormatter.format(subscriptionsMonthly, currencyCode: currencyCode))/mes")
                                        .font(.caption.weight(.medium))
                                } icon: {
                                    Image(systemName: "sparkles.tv.fill")
                                        .foregroundStyle(Color.accentColor)
                                }
                                Spacer()
                                if totalFixedIncomesMonthly > 0 {
                                    Text("Ingresos: +\(CurrencyFormatter.formatCompact(totalFixedIncomesMonthly, currencyCode: currencyCode))")
                                        .font(.caption.weight(.semibold))
                                        .foregroundStyle(Color.appIncome)
                                }
                            }
                        }
                        .padding(.vertical, 6)
                    }
                }

                if items.isEmpty {
                    Section {
                        EmptyStateView(
                            icon: "repeat.circle.fill",
                            title: "Sin pagos recurrentes",
                            message: "Controla tus suscripciones, alquiler, nómina o facturas periódicas en un solo lugar.",
                            buttonTitle: "Añadir recurrente",
                            action: { showingAdd = true }
                        )
                    }
                    .listRowBackground(Color.clear)
                } else {
                    if !activeExpenses.isEmpty {
                        Section("Gastos fijos y suscripciones") {
                            ForEach(activeExpenses) { item in
                                rowView(item)
                            }
                        }
                    }

                    if !activeIncomes.isEmpty {
                        Section("Ingresos recurrentes") {
                            ForEach(activeIncomes) { item in
                                rowView(item)
                            }
                        }
                    }

                    if !inactiveItems.isEmpty {
                        Section("Pausados") {
                            ForEach(inactiveItems) { item in
                                rowView(item)
                                    .opacity(0.6)
                            }
                        }
                    }
                }
            }
            .listStyle(.insetGrouped)
            .navigationTitle("Fijos y suscrip.")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        showingAdd = true
                    } label: {
                        Image(systemName: "plus.circle.fill")
                            .font(.title3)
                    }
                    .accessibilityLabel("Añadir pago recurrente")
                }
            }
            .sheet(isPresented: $showingAdd) {
                AddEditRecurringView()
            }
            .sheet(item: $editingItem) { item in
                AddEditRecurringView(item: item)
            }
            .alert("Movimiento registrado", isPresented: Binding(
                get: { recordedToast != nil },
                set: { if !$0 { recordedToast = nil } }
            )) {
                Button("OK", role: .cancel) {}
            } message: {
                Text(recordedToast ?? "")
            }
        }
    }

    private func rowView(_ item: RecurringTransaction) -> some View {
        Button {
            editingItem = item
        } label: {
            HStack(spacing: 12) {
                CategoryBadge(
                    icon: item.category?.icon ?? (item.isSubscription ? "repeat.circle.fill" : item.type.systemImage),
                    color: item.category?.color ?? (item.type == .income ? .appIncome : .appExpense),
                    size: 40
                )

                VStack(alignment: .leading, spacing: 3) {
                    HStack(spacing: 6) {
                        Text(item.title)
                            .font(.body.weight(.medium))
                            .foregroundStyle(.primary)
                        if item.isSubscription {
                            Text("Suscrip.")
                                .font(.caption2.weight(.semibold))
                                .padding(.horizontal, 6)
                                .padding(.vertical, 2)
                                .background(Color.accentColor.opacity(0.14), in: Capsule())
                                .foregroundStyle(Color.accentColor)
                        }
                    }

                    let days = item.nextDueDate.daysFromToday
                    let dueLabel = days == 0 ? "Hoy" : (days == 1 ? "Mañana" : (days > 0 ? "En \(days) días" : "Pendiente"))
                    Text("\(item.frequency.label) · Próximo: \(dueLabel)")
                        .font(.caption)
                        .foregroundStyle(days <= 2 && item.isActive ? Color.appWarning : Color.secondary)
                }

                Spacer()

                VStack(alignment: .trailing, spacing: 2) {
                    Text(CurrencyFormatter.format(item.type == .income ? item.amount : -item.amount, currencyCode: currencyCode, showSign: true))
                        .font(.subheadline.weight(.bold))
                        .monospacedDigit()
                        .foregroundStyle(item.type == .income ? Color.appIncome : Color.primary)
                    if item.frequency != .monthly {
                        Text("\(CurrencyFormatter.formatCompact(item.monthlyEquivalent, currencyCode: currencyCode))/mes")
                            .font(.caption2)
                            .foregroundStyle(.secondary)
                    }
                }
            }
            .padding(.vertical, 2)
        }
        .buttonStyle(.plain)
        .swipeActions(edge: .leading, allowsFullSwipe: false) {
            Button {
                RecurringService.recordNow(item, in: modelContext)
                recordedToast = "Se ha añadido \"\(item.title)\" a tus movimientos de hoy."
            } label: {
                Label("Registrar", systemImage: "checkmark.circle")
            }
            .tint(.appIncome)
        }
        .swipeActions(edge: .trailing, allowsFullSwipe: false) {
            Button(role: .destructive) {
                modelContext.delete(item)
                try? modelContext.save()
            } label: {
                Label("Eliminar", systemImage: "trash")
            }

            Button {
                item.isActive.toggle()
                try? modelContext.save()
            } label: {
                Label(item.isActive ? "Pausar" : "Activar", systemImage: item.isActive ? "pause.circle" : "play.circle")
            }
            .tint(.orange)
        }
    }
}
