import SwiftData
import SwiftUI

struct GoalsView: View {
    @Query(sort: \SavingsGoal.createdAt) private var goals: [SavingsGoal]
    @AppStorage("selectedCurrencyCode") private var currencyCode = CurrencyFormatter.defaultCurrencyCode

    @State private var showingAddGoal = false

    private var totalSaved: Double {
        goals.reduce(0) { $0 + $1.currentAmount }
    }

    private var totalTarget: Double {
        goals.reduce(0) { $0 + $1.targetAmount }
    }

    private var overallProgress: Double {
        guard totalTarget > 0 else { return 0 }
        return min(totalSaved / totalTarget, 1)
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    if !goals.isEmpty {
                        summaryCard
                    }

                    if goals.isEmpty {
                        EmptyStateView(
                            icon: "target",
                            title: "Aún no tienes metas",
                            message: "Crea objetivos de ahorro como un fondo de emergencia, un viaje o una compra importante.",
                            buttonTitle: "Nueva meta",
                            action: { showingAddGoal = true }
                        )
                        .padding(.top, 24)
                    } else {
                        VStack(spacing: 12) {
                            ForEach(goals) { goal in
                                NavigationLink {
                                    GoalDetailView(goal: goal)
                                } label: {
                                    GoalCardView(goal: goal, currencyCode: currencyCode)
                                }
                                .buttonStyle(.plain)
                            }
                        }
                    }
                }
                .padding(.horizontal, 16)
                .padding(.bottom, 24)
            }
            .background(Color(.systemGroupedBackground))
            .navigationTitle("Metas de ahorro")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        showingAddGoal = true
                    } label: {
                        Image(systemName: "plus.circle.fill")
                            .font(.title3)
                    }
                    .accessibilityLabel("Nueva meta")
                }
            }
            .sheet(isPresented: $showingAddGoal) {
                AddEditGoalView()
            }
        }
    }

    private var summaryCard: some View {
        HStack(spacing: 18) {
            ZStack {
                CircularProgressRing(progress: overallProgress, color: .appIncome, lineWidth: 9, size: 78)
                Text("\(Int(overallProgress * 100))%")
                    .font(.subheadline.bold())
                    .monospacedDigit()
            }

            VStack(alignment: .leading, spacing: 5) {
                Text("Total ahorrado")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                Text(CurrencyFormatter.format(totalSaved, currencyCode: currencyCode))
                    .font(.title2.bold())
                    .monospacedDigit()
                Text("Objetivo global: \(CurrencyFormatter.format(totalTarget, currencyCode: currencyCode))")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }

            Spacer()
        }
        .padding(18)
        .background(Color(.secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 20, style: .continuous))
    }
}

private struct GoalCardView: View {
    let goal: SavingsGoal
    let currencyCode: String

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(spacing: 12) {
                CategoryBadge(icon: goal.icon, color: goal.color, size: 44)

                VStack(alignment: .leading, spacing: 3) {
                    HStack(spacing: 6) {
                        Text(goal.name)
                            .font(.body.weight(.semibold))
                            .foregroundStyle(.primary)
                        if goal.isCompleted {
                            Image(systemName: "checkmark.seal.fill")
                                .foregroundStyle(Color.appIncome)
                                .font(.subheadline)
                        }
                    }

                    if let deadline = goal.deadline {
                        let days = deadline.daysFromToday
                        Text(goal.isCompleted ? "Objetivo completado" : (days >= 0 ? "Objetivo: \(deadline.spanishMediumDate) (\(days) días)" : "Plazo vencido"))
                            .font(.caption)
                            .foregroundStyle(!goal.isCompleted && days < 0 ? Color.appExpense : Color.secondary)
                    } else {
                        Text(goal.isCompleted ? "Objetivo completado" : "Sin fecha límite")
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }
                }

                Spacer()

                Image(systemName: "chevron.right")
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(.tertiary)
            }

            ProgressBarView(progress: goal.progress, color: goal.isCompleted ? .appIncome : goal.color, height: 9)

            HStack {
                Text(CurrencyFormatter.format(goal.currentAmount, currencyCode: currencyCode))
                    .font(.subheadline.weight(.bold))
                    .monospacedDigit()
                Text("de \(CurrencyFormatter.format(goal.targetAmount, currencyCode: currencyCode))")
                    .font(.caption)
                    .monospacedDigit()
                    .foregroundStyle(.secondary)

                Spacer()

                Text("\(Int(goal.progress * 100))%")
                    .font(.caption.weight(.bold))
                    .monospacedDigit()
                    .foregroundStyle(goal.color)
            }
        }
        .padding(16)
        .background(Color(.secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 18, style: .continuous))
    }
}
