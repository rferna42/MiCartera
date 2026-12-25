import SwiftData
import SwiftUI

struct GoalDetailView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss
    @AppStorage("selectedCurrencyCode") private var currencyCode = CurrencyFormatter.defaultCurrencyCode

    let goal: SavingsGoal

    @State private var showingEdit = false
    @State private var showingAddFunds = false
    @State private var isWithdrawal = false
    @State private var amountText = ""
    @State private var contributionNote = ""
    @State private var feedbackTrigger = false

    private var sortedContributions: [GoalContribution] {
        goal.contributions.sorted { $0.date > $1.date }
    }

    var body: some View {
        ScrollView {
            VStack(spacing: 18) {
                VStack(spacing: 16) {
                    ZStack {
                        CircularProgressRing(
                            progress: goal.progress,
                            color: goal.isCompleted ? .appIncome : goal.color,
                            lineWidth: 14,
                            size: 168
                        )
                        VStack(spacing: 4) {
                            Image(systemName: goal.icon)
                                .font(.title2)
                                .foregroundStyle(goal.color)
                            Text("\(Int(goal.progress * 100))%")
                                .font(.title.bold())
                                .monospacedDigit()
                        }
                    }

                    VStack(spacing: 4) {
                        Text(CurrencyFormatter.format(goal.currentAmount, currencyCode: currencyCode))
                            .font(.title.bold())
                            .monospacedDigit()
                        Text("de \(CurrencyFormatter.format(goal.targetAmount, currencyCode: currencyCode))")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }

                    if goal.isCompleted {
                        Label("¡Meta alcanzada!", systemImage: "checkmark.seal.fill")
                            .font(.subheadline.weight(.semibold))
                            .foregroundStyle(Color.appIncome)
                            .padding(.horizontal, 14)
                            .padding(.vertical, 6)
                            .background(Color.appIncome.opacity(0.14), in: Capsule())
                    } else {
                        Text("Faltan \(CurrencyFormatter.format(goal.remainingAmount, currencyCode: currencyCode))")
                            .font(.subheadline.weight(.medium))
                            .foregroundStyle(.secondary)
                    }

                    if let deadline = goal.deadline, !goal.isCompleted {
                        let monthsLeft = max(Calendar.current.dateComponents([.month], from: Date(), to: deadline).month ?? 0, 1)
                        let suggestedMonthly = goal.remainingAmount / Double(monthsLeft)
                        Text("Sugerencia: \(CurrencyFormatter.format(suggestedMonthly, currencyCode: currencyCode))/mes hasta \(deadline.spanishMediumDate)")
                            .font(.caption)
                            .foregroundStyle(.secondary)
                            .multilineTextAlignment(.center)
                    }

                    if !goal.note.isEmpty {
                        Text(goal.note)
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                            .multilineTextAlignment(.center)
                    }

                    HStack(spacing: 12) {
                        Button {
                            isWithdrawal = false
                            amountText = ""
                            contributionNote = ""
                            showingAddFunds = true
                        } label: {
                            Label("Aportar", systemImage: "plus.circle.fill")
                                .font(.subheadline.weight(.semibold))
                                .frame(maxWidth: .infinity)
                        }
                        .buttonStyle(.borderedProminent)
                        .tint(goal.color)

                        Button {
                            isWithdrawal = true
                            amountText = ""
                            contributionNote = ""
                            showingAddFunds = true
                        } label: {
                            Label("Retirar", systemImage: "minus.circle")
                                .font(.subheadline.weight(.semibold))
                                .frame(maxWidth: .infinity)
                        }
                        .buttonStyle(.bordered)
                        .disabled(goal.currentAmount <= 0)
                    }
                }
                .padding(20)
                .background(Color(.secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 22, style: .continuous))

                VStack(alignment: .leading, spacing: 12) {
                    Text("Historial de movimientos")
                        .font(.headline)
                        .padding(.horizontal, 4)

                    if sortedContributions.isEmpty {
                        Text("Aún no has registrado aportaciones en esta meta.")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding(16)
                            .background(Color(.secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
                    } else {
                        VStack(spacing: 0) {
                            ForEach(sortedContributions) { item in
                                HStack {
                                    VStack(alignment: .leading, spacing: 2) {
                                        Text(item.note.isEmpty ? (item.amount >= 0 ? "Aportación" : "Retirada") : item.note)
                                            .font(.subheadline.weight(.medium))
                                        Text(item.date.spanishMediumDate)
                                            .font(.caption)
                                            .foregroundStyle(.secondary)
                                    }
                                    Spacer()
                                    Text(CurrencyFormatter.format(item.amount, currencyCode: currencyCode, showSign: true))
                                        .font(.subheadline.weight(.semibold))
                                        .monospacedDigit()
                                        .foregroundStyle(item.amount >= 0 ? Color.appIncome : Color.appExpense)
                                }
                                .padding(.horizontal, 16)
                                .padding(.vertical, 12)

                                if item.id != sortedContributions.last?.id {
                                    Divider().padding(.leading, 16)
                                }
                            }
                        }
                        .background(Color(.secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
                    }
                }
            }
            .padding(16)
        }
        .background(Color(.systemGroupedBackground))
        .navigationTitle(goal.name)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Menu {
                    Button {
                        showingEdit = true
                    } label: {
                        Label("Editar meta", systemImage: "pencil")
                    }
                    Button(role: .destructive) {
                        modelContext.delete(goal)
                        try? modelContext.save()
                        dismiss()
                    } label: {
                        Label("Eliminar meta", systemImage: "trash")
                    }
                } label: {
                    Image(systemName: "ellipsis.circle")
                }
            }
        }
        .sensoryFeedback(.success, trigger: feedbackTrigger)
        .sheet(isPresented: $showingEdit) {
            AddEditGoalView(goal: goal)
        }
        .sheet(isPresented: $showingAddFunds) {
            NavigationStack {
                Form {
                    Section(isWithdrawal ? "Retirar fondos" : "Añadir fondos") {
                        HStack {
                            Text(CurrencyFormatter.symbol(for: currencyCode))
                                .foregroundStyle(.secondary)
                            TextField("0,00", text: $amountText)
                                .keyboardType(.decimalPad)
                                .font(.title2.bold())
                                .monospacedDigit()
                        }
                        TextField("Nota opcional", text: $contributionNote)
                    }
                }
                .navigationTitle(isWithdrawal ? "Retirar" : "Aportar")
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .cancellationAction) {
                        Button("Cancelar") { showingAddFunds = false }
                    }
                    ToolbarItem(placement: .confirmationAction) {
                        Button("Confirmar") {
                            applyFundChange()
                        }
                        .fontWeight(.semibold)
                        .disabled((CurrencyFormatter.parseAmount(amountText) ?? 0) <= 0)
                    }
                }
            }
            .presentationDetents([.medium])
        }
    }

    private func applyFundChange() {
        guard let value = CurrencyFormatter.parseAmount(amountText), value > 0 else { return }
        let signed = isWithdrawal ? -min(value, goal.currentAmount) : value
        guard abs(signed) > 0 else { return }

        goal.currentAmount = max(0, goal.currentAmount + signed)
        let contribution = GoalContribution(
            amount: signed,
            date: Date(),
            note: contributionNote.trimmingCharacters(in: .whitespacesAndNewlines),
            goal: goal
        )
        modelContext.insert(contribution)
        try? modelContext.save()

        feedbackTrigger.toggle()
        showingAddFunds = false
    }
}
