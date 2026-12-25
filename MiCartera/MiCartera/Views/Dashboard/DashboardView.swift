import SwiftData
import SwiftUI

struct DashboardView: View {
    @Environment(\.modelContext) private var modelContext
    @Query(sort: \Transaction.date, order: .reverse) private var allTransactions: [Transaction]
    @Query(sort: \Budget.createdAt) private var allBudgets: [Budget]
    @Query(sort: \SavingsGoal.createdAt) private var allGoals: [SavingsGoal]
    @Query(sort: \RecurringTransaction.nextDueDate) private var allRecurring: [RecurringTransaction]

    @Binding var selectedMonth: Date
    let onOpenTab: (AppTab) -> Void
    let onQuickAdd: () -> Void
    let onOpenSettings: () -> Void

    @AppStorage("selectedCurrencyCode") private var currencyCode = CurrencyFormatter.defaultCurrencyCode

    private var monthTransactions: [Transaction] {
        allTransactions.filter { $0.date.isSameMonth(as: selectedMonth) }
    }

    private var totalBalanceAllTime: Double {
        allTransactions.reduce(0) { $0 + $1.signedAmount }
    }

    private var monthIncome: Double {
        monthTransactions.filter { $0.type == .income }.reduce(0) { $0 + $1.amount }
    }

    private var monthExpenses: Double {
        monthTransactions.filter { $0.type == .expense }.reduce(0) { $0 + $1.amount }
    }

    private var monthNet: Double {
        monthIncome - monthExpenses
    }

    private var savingsRate: Double {
        guard monthIncome > 0 else { return 0 }
        return max(0, (monthIncome - monthExpenses) / monthIncome)
    }

    private var categorySlices: [CategorySpendingSlice] {
        let expenses = monthTransactions.filter { $0.type == .expense }
        let total = expenses.reduce(0) { $0 + $1.amount }
        guard total > 0 else { return [] }

        var grouped: [UUID: (name: String, icon: String, color: Color, total: Double)] = [:]
        let fallbackID = UUID(uuidString: "00000000-0000-0000-0000-000000000000")!

        for tx in expenses {
            let key = tx.category?.id ?? fallbackID
            let name = tx.category?.name ?? "Sin categoría"
            let icon = tx.category?.icon ?? "tag.fill"
            let color = tx.category?.color ?? .gray

            if let existing = grouped[key] {
                grouped[key] = (existing.name, existing.icon, existing.color, existing.total + tx.amount)
            } else {
                grouped[key] = (name, icon, color, tx.amount)
            }
        }

        return grouped.map { key, value in
            CategorySpendingSlice(
                id: key,
                name: value.name,
                icon: value.icon,
                color: value.color,
                total: value.total,
                percentage: value.total / total
            )
        }
        .sorted { $0.total > $1.total }
    }

    private var sixMonthTrend: [MonthlyComparisonPoint] {
        var result: [MonthlyComparisonPoint] = []
        for offset in stride(from: -5, through: 0, by: 1) {
            let monthDate = selectedMonth.addingMonths(offset).startOfMonth
            let txs = allTransactions.filter { $0.date.isSameMonth(as: monthDate) }
            let inc = txs.filter { $0.type == .income }.reduce(0) { $0 + $1.amount }
            let exp = txs.filter { $0.type == .expense }.reduce(0) { $0 + $1.amount }

            result.append(MonthlyComparisonPoint(monthDate: monthDate, monthLabel: monthDate.spanishShortMonth, kind: "Ingresos", amount: inc))
            result.append(MonthlyComparisonPoint(monthDate: monthDate, monthLabel: monthDate.spanishShortMonth, kind: "Gastos", amount: exp))
        }
        return result
    }

    private var budgetAlerts: [(budget: Budget, spent: Double, ratio: Double)] {
        let month = selectedMonth.monthNumber
        let year = selectedMonth.yearNumber

        var byCat: [UUID: Budget] = [:]
        for b in allBudgets where b.matches(month: month, year: year) {
            guard let id = b.category?.id else { continue }
            if let existing = byCat[id] {
                let isExact = (b.month == month && b.year == year)
                let existingExact = (existing.month == month && existing.year == year)
                if isExact && !existingExact {
                    byCat[id] = b
                }
            } else {
                byCat[id] = b
            }
        }

        return byCat.values.compactMap { budget in
            guard let catID = budget.category?.id, budget.amountLimit > 0 else { return nil }
            let spent = monthTransactions
                .filter { $0.type == .expense && $0.category?.id == catID }
                .reduce(0) { $0 + $1.amount }
            let ratio = spent / budget.amountLimit
            return ratio >= budget.alertThreshold ? (budget, spent, ratio) : nil
        }
        .sorted { $0.ratio > $1.ratio }
    }

    private var upcomingRecurring: [RecurringTransaction] {
        allRecurring
            .filter { $0.isActive && $0.type == .expense }
            .sorted { $0.nextDueDate < $1.nextDueDate }
            .prefix(3)
            .map { $0 }
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    MonthSelectorView(selectedMonth: $selectedMonth)

                    heroBalanceCard

                    if allTransactions.isEmpty {
                        welcomeDemoBanner
                    }

                    if !budgetAlerts.isEmpty {
                        budgetAlertsCard
                    }

                    CategoryDonutChartCard(
                        slices: categorySlices,
                        totalExpenses: monthExpenses,
                        currencyCode: currencyCode
                    )

                    MonthlyTrendBarChartCard(
                        points: sixMonthTrend,
                        currencyCode: currencyCode
                    )

                    if !allGoals.isEmpty {
                        goalsPreviewCard
                    }

                    if !upcomingRecurring.isEmpty {
                        upcomingRecurringCard
                    }

                    recentTransactionsCard
                }
                .padding(.horizontal, 16)
                .padding(.bottom, 28)
            }
            .background(Color(.systemGroupedBackground))
            .navigationTitle("Resumen")
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button(action: onOpenSettings) {
                        Image(systemName: "gearshape.fill")
                    }
                    .accessibilityLabel("Ajustes")
                }

                ToolbarItem(placement: .topBarTrailing) {
                    Button(action: onQuickAdd) {
                        Image(systemName: "plus.circle.fill")
                            .font(.title3)
                    }
                    .accessibilityLabel("Nuevo movimiento")
                }
            }
        }
    }

    private var heroBalanceCard: some View {
        VStack(alignment: .leading, spacing: 18) {
            HStack(alignment: .top) {
                VStack(alignment: .leading, spacing: 5) {
                    Text("Balance del mes")
                        .font(.subheadline.weight(.medium))
                        .foregroundStyle(.white.opacity(0.82))
                    Text(CurrencyFormatter.format(monthNet, currencyCode: currencyCode, showSign: true))
                        .font(.system(size: 34, weight: .bold, design: .rounded))
                        .monospacedDigit()
                        .foregroundStyle(.white)
                        .minimumScaleFactor(0.7)
                        .lineLimit(1)
                }
                Spacer()
                if monthIncome > 0 {
                    VStack(alignment: .trailing, spacing: 2) {
                        Text("Ahorro")
                            .font(.caption2)
                            .foregroundStyle(.white.opacity(0.8))
                        Text("\(Int((savingsRate * 100).rounded()))%")
                            .font(.subheadline.bold())
                            .monospacedDigit()
                            .foregroundStyle(.white)
                    }
                    .padding(.horizontal, 10)
                    .padding(.vertical, 6)
                    .background(.white.opacity(0.18), in: RoundedRectangle(cornerRadius: 10, style: .continuous))
                }
            }

            HStack(spacing: 12) {
                heroMetric(
                    label: "Ingresos",
                    value: CurrencyFormatter.format(monthIncome, currencyCode: currencyCode),
                    icon: "arrow.down.left"
                )
                heroMetric(
                    label: "Gastos",
                    value: CurrencyFormatter.format(monthExpenses, currencyCode: currencyCode),
                    icon: "arrow.up.right"
                )
            }

            HStack {
                Text("Balance acumulado total")
                    .font(.caption)
                    .foregroundStyle(.white.opacity(0.78))
                Spacer()
                Text(CurrencyFormatter.format(totalBalanceAllTime, currencyCode: currencyCode))
                    .font(.caption.weight(.bold))
                    .monospacedDigit()
                    .foregroundStyle(.white)
            }
            .padding(.top, 2)
        }
        .padding(20)
        .background(
            LinearGradient(
                colors: [Color(hex: "#1E293B"), Color(hex: "#0F766E")],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            ),
            in: RoundedRectangle(cornerRadius: 24, style: .continuous)
        )
        .shadow(color: .black.opacity(0.12), radius: 12, x: 0, y: 6)
    }

    private func heroMetric(label: String, value: String, icon: String) -> some View {
        HStack(spacing: 10) {
            ZStack {
                Circle()
                    .fill(.white.opacity(0.18))
                    .frame(width: 32, height: 32)
                Image(systemName: icon)
                    .font(.caption.bold())
                    .foregroundStyle(.white)
            }

            VStack(alignment: .leading, spacing: 2) {
                Text(label)
                    .font(.caption2)
                    .foregroundStyle(.white.opacity(0.8))
                Text(value)
                    .font(.subheadline.weight(.bold))
                    .monospacedDigit()
                    .foregroundStyle(.white)
                    .lineLimit(1)
                    .minimumScaleFactor(0.75)
            }
            Spacer(minLength: 0)
        }
        .padding(.horizontal, 12)
        .padding(.vertical, 10)
        .background(.white.opacity(0.12), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }

    private var welcomeDemoBanner: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 10) {
                Image(systemName: "sparkles")
                    .font(.title3)
                    .foregroundStyle(Color.accentColor)
                Text("¿Quieres ver MiCartera en acción?")
                    .font(.subheadline.weight(.semibold))
            }
            Text("Añade tu primer movimiento con el botón +, o carga datos de ejemplo para probar gráficos, presupuestos y metas al instante.")
                .font(.caption)
                .foregroundStyle(.secondary)
            HStack(spacing: 10) {
                Button("Añadir movimiento", action: onQuickAdd)
                    .buttonStyle(.borderedProminent)
                    .controlSize(.small)
                Button("Cargar ejemplos") {
                    withAnimation {
                        SampleDataService.loadDemoData(in: modelContext)
                    }
                }
                .buttonStyle(.bordered)
                .controlSize(.small)
            }
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Color(.secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 18, style: .continuous))
    }

    private var budgetAlertsCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Label("Alertas de presupuesto", systemImage: "bell.badge.fill")
                    .font(.headline)
                    .foregroundStyle(Color.appWarning)
                Spacer()
                Button("Ver todos") { onOpenTab(.budgets) }
                    .font(.caption.weight(.semibold))
            }

            ForEach(budgetAlerts.prefix(3), id: \.budget.id) { item in
                let isExceeded = item.ratio >= 1.0
                VStack(alignment: .leading, spacing: 6) {
                    HStack {
                        Text(item.budget.category?.name ?? "Categoría")
                            .font(.subheadline.weight(.medium))
                        Spacer()
                        Text("\(CurrencyFormatter.formatCompact(item.spent, currencyCode: currencyCode)) / \(CurrencyFormatter.formatCompact(item.budget.amountLimit, currencyCode: currencyCode))")
                            .font(.caption.weight(.semibold))
                            .monospacedDigit()
                            .foregroundStyle(isExceeded ? Color.appExpense : Color.appWarning)
                    }
                    ProgressBarView(
                        progress: item.ratio,
                        color: isExceeded ? .appExpense : .appWarning,
                        height: 6
                    )
                }
            }
        }
        .padding(16)
        .background(Color(.secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 20, style: .continuous))
    }

    private var goalsPreviewCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text("Metas de ahorro")
                    .font(.headline)
                Spacer()
                Button("Ver todas") { onOpenTab(.goals) }
                    .font(.caption.weight(.semibold))
            }

            ForEach(allGoals.prefix(3)) { goal in
                VStack(alignment: .leading, spacing: 6) {
                    HStack {
                        Image(systemName: goal.icon)
                            .foregroundStyle(goal.color)
                            .font(.subheadline)
                        Text(goal.name)
                            .font(.subheadline.weight(.medium))
                        Spacer()
                        Text("\(Int(goal.progress * 100))%")
                            .font(.caption.weight(.bold))
                            .monospacedDigit()
                            .foregroundStyle(goal.color)
                    }
                    ProgressBarView(progress: goal.progress, color: goal.color, height: 7)
                }
            }
        }
        .padding(16)
        .background(Color(.secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 20, style: .continuous))
    }

    private var upcomingRecurringCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text("Próximos pagos fijos")
                    .font(.headline)
                Spacer()
                Button("Ver todos") { onOpenTab(.recurring) }
                    .font(.caption.weight(.semibold))
            }

            ForEach(upcomingRecurring) { item in
                HStack(spacing: 12) {
                    CategoryBadge(
                        icon: item.category?.icon ?? "repeat.circle.fill",
                        color: item.category?.color ?? .accentColor,
                        size: 36
                    )
                    VStack(alignment: .leading, spacing: 2) {
                        Text(item.title)
                            .font(.subheadline.weight(.medium))
                        Text(item.nextDueDate.spanishMediumDate)
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }
                    Spacer()
                    Text(CurrencyFormatter.format(item.amount, currencyCode: currencyCode))
                        .font(.subheadline.weight(.semibold))
                        .monospacedDigit()
                }
            }
        }
        .padding(16)
        .background(Color(.secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 20, style: .continuous))
    }

    private var recentTransactionsCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text("Últimos movimientos")
                    .font(.headline)
                Spacer()
                Button("Ver todos") { onOpenTab(.transactions) }
                    .font(.caption.weight(.semibold))
            }

            if monthTransactions.isEmpty {
                Text("Sin movimientos registrados en este mes.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .padding(.vertical, 8)
            } else {
                ForEach(monthTransactions.prefix(5)) { tx in
                    TransactionRowView(transaction: tx)
                    if tx.id != monthTransactions.prefix(5).last?.id {
                        Divider().padding(.leading, 54)
                    }
                }
            }
        }
        .padding(16)
        .background(Color(.secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 20, style: .continuous))
    }
}
