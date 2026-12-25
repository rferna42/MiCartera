import SwiftData
import SwiftUI

struct BudgetsView: View {
    @Environment(\.modelContext) private var modelContext
    @Query(sort: \Budget.createdAt) private var allBudgets: [Budget]
    @Query(sort: \Transaction.date, order: .reverse) private var allTransactions: [Transaction]

    @Binding var selectedMonth: Date
    @AppStorage("selectedCurrencyCode") private var currencyCode = CurrencyFormatter.defaultCurrencyCode

    @State private var showingAddBudget = false
    @State private var editingBudget: Budget? = nil

    private var activeBudgets: [Budget] {
        let month = selectedMonth.monthNumber
        let year = selectedMonth.yearNumber

        // Prefer explicit budget for the selected month over an older recurring budget for the same category.
        var byCategory: [UUID: Budget] = [:]
        for budget in allBudgets where budget.matches(month: month, year: year) {
            guard let catID = budget.category?.id else { continue }
            if let existing = byCategory[catID] {
                let isExact = (budget.month == month && budget.year == year)
                let existingIsExact = (existing.month == month && existing.year == year)
                if isExact && !existingIsExact {
                    byCategory[catID] = budget
                } else if isExact == existingIsExact && budget.createdAt > existing.createdAt {
                    byCategory[catID] = budget
                }
            } else {
                byCategory[catID] = budget
            }
        }

        return byCategory.values.sorted {
            spent(for: $0) / max($0.amountLimit, 1) > spent(for: $1) / max($1.amountLimit, 1)
        }
    }

    private var monthExpenses: [Transaction] {
        allTransactions.filter { $0.type == .expense && $0.date.isSameMonth(as: selectedMonth) }
    }

    private var totalBudgeted: Double {
        activeBudgets.reduce(0) { $0 + $1.amountLimit }
    }

    private var totalSpentInBudgets: Double {
        activeBudgets.reduce(0) { $0 + spent(for: $1) }
    }

    private func spent(for budget: Budget) -> Double {
        guard let catID = budget.category?.id else { return 0 }
        return monthExpenses
            .filter { $0.category?.id == catID }
            .reduce(0) { $0 + $1.amount }
    }

    private func statusColor(ratio: Double, threshold: Double) -> Color {
        if ratio >= 1.0 { return .appExpense }
        if ratio >= threshold { return .appWarning }
        return .appIncome
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    MonthSelectorView(selectedMonth: $selectedMonth)

                    if !activeBudgets.isEmpty {
                        overallSummaryCard
                    }

                    if activeBudgets.isEmpty {
                        EmptyStateView(
                            icon: "slider.horizontal.3",
                            title: "Sin presupuestos configurados",
                            message: "Define límites mensuales por categoría y recibe avisos visuales cuando te acerques al límite.",
                            buttonTitle: "Crear presupuesto",
                            action: { showingAddBudget = true }
                        )
                        .padding(.top, 16)
                    } else {
                        VStack(spacing: 12) {
                            ForEach(activeBudgets) { budget in
                                let amountSpent = spent(for: budget)
                                let ratio = budget.amountLimit > 0 ? amountSpent / budget.amountLimit : 0
                                let color = statusColor(ratio: ratio, threshold: budget.alertThreshold)

                                Button {
                                    editingBudget = budget
                                } label: {
                                    BudgetCardView(
                                        budget: budget,
                                        spent: amountSpent,
                                        ratio: ratio,
                                        statusColor: color,
                                        currencyCode: currencyCode
                                    )
                                }
                                .buttonStyle(.plain)
                                .contextMenu {
                                    Button {
                                        editingBudget = budget
                                    } label: {
                                        Label("Editar", systemImage: "pencil")
                                    }
                                    Button(role: .destructive) {
                                        modelContext.delete(budget)
                                        try? modelContext.save()
                                    } label: {
                                        Label("Eliminar", systemImage: "trash")
                                    }
                                }
                            }
                        }
                    }
                }
                .padding(.horizontal, 16)
                .padding(.bottom, 24)
            }
            .background(Color(.systemGroupedBackground))
            .navigationTitle("Presupuestos")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        showingAddBudget = true
                    } label: {
                        Image(systemName: "plus.circle.fill")
                            .font(.title3)
                    }
                    .accessibilityLabel("Añadir presupuesto")
                }
            }
            .sheet(isPresented: $showingAddBudget) {
                AddEditBudgetView(month: selectedMonth.monthNumber, year: selectedMonth.yearNumber)
            }
            .sheet(item: $editingBudget) { budget in
                AddEditBudgetView(budget: budget, month: selectedMonth.monthNumber, year: selectedMonth.yearNumber)
            }
        }
    }

    private var overallSummaryCard: some View {
        let ratio = totalBudgeted > 0 ? totalSpentInBudgets / totalBudgeted : 0
        let remaining = totalBudgeted - totalSpentInBudgets
        let color = statusColor(ratio: ratio, threshold: 0.8)

        return VStack(alignment: .leading, spacing: 14) {
            HStack {
                VStack(alignment: .leading, spacing: 4) {
                    Text("Presupuesto total del mes")
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                    HStack(alignment: .firstTextBaseline, spacing: 6) {
                        Text(CurrencyFormatter.format(totalSpentInBudgets, currencyCode: currencyCode))
                            .font(.title.bold())
                            .monospacedDigit()
                            .lineLimit(1)
                            .minimumScaleFactor(0.75)
                        Text("de \(CurrencyFormatter.formatCompact(totalBudgeted, currencyCode: currencyCode))")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }
                }

                Spacer()

                Text("\(Int(min(ratio * 100, 999)))%")
                    .font(.headline.bold())
                    .monospacedDigit()
                    .foregroundStyle(color)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 6)
                    .background(color.opacity(0.14), in: Capsule())
            }

            ProgressBarView(progress: ratio, color: color, height: 10)

            HStack {
                Text(remaining >= 0
                     ? "Disponible: \(CurrencyFormatter.format(remaining, currencyCode: currencyCode))"
                     : "Excedido en: \(CurrencyFormatter.format(abs(remaining), currencyCode: currencyCode))")
                    .font(.caption.weight(.semibold))
                    .monospacedDigit()
                    .foregroundStyle(remaining >= 0 ? Color.secondary : Color.appExpense)

                Spacer()

                Text("\(activeBudgets.count) \(activeBudgets.count == 1 ? "categoría" : "categorías")")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
        }
        .padding(18)
        .background(Color(.secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 20, style: .continuous))
    }
}

private struct BudgetCardView: View {
    let budget: Budget
    let spent: Double
    let ratio: Double
    let statusColor: Color
    let currencyCode: String

    private var remaining: Double {
        budget.amountLimit - spent
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(spacing: 12) {
                CategoryBadge(
                    icon: budget.category?.icon ?? "tag.fill",
                    color: budget.category?.color ?? .accentColor,
                    size: 40
                )

                VStack(alignment: .leading, spacing: 2) {
                    Text(budget.category?.name ?? "Categoría")
                        .font(.body.weight(.semibold))
                        .foregroundStyle(.primary)

                    HStack(spacing: 6) {
                        Text(budget.isRecurringMonthly ? "Mensual" : "Solo este mes")
                            .font(.caption)
                            .foregroundStyle(.secondary)

                        if ratio >= 1.0 {
                            Label("Superado", systemImage: "exclamationmark.triangle.fill")
                                .font(.caption2.weight(.semibold))
                                .foregroundStyle(Color.appExpense)
                        } else if ratio >= budget.alertThreshold {
                            Label("Cerca del límite", systemImage: "bell.badge.fill")
                                .font(.caption2.weight(.semibold))
                                .foregroundStyle(Color.appWarning)
                        }
                    }
                }

                Spacer()

                VStack(alignment: .trailing, spacing: 2) {
                    Text(CurrencyFormatter.format(spent, currencyCode: currencyCode))
                        .font(.subheadline.weight(.bold))
                        .monospacedDigit()
                        .foregroundStyle(ratio >= 1.0 ? Color.appExpense : Color.primary)
                    Text("de \(CurrencyFormatter.format(budget.amountLimit, currencyCode: currencyCode))")
                        .font(.caption)
                        .monospacedDigit()
                        .foregroundStyle(.secondary)
                }
            }

            ProgressBarView(progress: ratio, color: statusColor, height: 8)

            HStack {
                Text(remaining >= 0
                     ? "Quedan \(CurrencyFormatter.format(remaining, currencyCode: currencyCode))"
                     : "Excedido en \(CurrencyFormatter.format(abs(remaining), currencyCode: currencyCode))")
                    .font(.caption)
                    .monospacedDigit()
                    .foregroundStyle(remaining >= 0 ? Color.secondary : Color.appExpense)

                Spacer()

                Text("\(Int(min(ratio * 100, 999)))%")
                    .font(.caption.weight(.semibold))
                    .monospacedDigit()
                    .foregroundStyle(statusColor)
            }
        }
        .padding(16)
        .background(Color(.secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 18, style: .continuous))
    }
}
