import SwiftData
import SwiftUI

struct AddEditGoalView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss
    @AppStorage("selectedCurrencyCode") private var currencyCode = CurrencyFormatter.defaultCurrencyCode

    let existingGoal: SavingsGoal?

    @State private var name = ""
    @State private var targetText = ""
    @State private var initialText = ""
    @State private var hasDeadline = false
    @State private var deadline = Calendar.current.date(byAdding: .month, value: 6, to: Date()) ?? Date()
    @State private var selectedIcon = "shield.fill"
    @State private var selectedColorHex = "#00B894"
    @State private var note = ""

    private let iconOptions = [
        "shield.fill", "airplane", "house.fill", "car.fill", "laptopcomputer",
        "graduationcap.fill", "heart.fill", "gift.fill", "camera.fill", "sun.max.fill",
        "bag.fill", "star.fill"
    ]

    init(goal: SavingsGoal? = nil) {
        self.existingGoal = goal
    }

    private var isValid: Bool {
        !name.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
        && (CurrencyFormatter.parseAmount(targetText) ?? 0) > 0
    }

    var body: some View {
        NavigationStack {
            Form {
                Section("Meta") {
                    TextField("Nombre (ej. Viaje a Japón)", text: $name)
                    HStack {
                        Text("Objetivo")
                        Spacer()
                        TextField("0,00", text: $targetText)
                            .keyboardType(.decimalPad)
                            .multilineTextAlignment(.trailing)
                            .monospacedDigit()
                        Text(CurrencyFormatter.symbol(for: currencyCode))
                            .foregroundStyle(.secondary)
                    }
                    if existingGoal == nil {
                        HStack {
                            Text("Ahorrado inicial")
                            Spacer()
                            TextField("0,00", text: $initialText)
                                .keyboardType(.decimalPad)
                                .multilineTextAlignment(.trailing)
                                .monospacedDigit()
                            Text(CurrencyFormatter.symbol(for: currencyCode))
                                .foregroundStyle(.secondary)
                        }
                    }
                    Toggle("Establecer fecha objetivo", isOn: $hasDeadline)
                    if hasDeadline {
                        DatePicker("Fecha límite", selection: $deadline, displayedComponents: .date)
                    }
                    TextField("Nota opcional", text: $note, axis: .vertical)
                        .lineLimit(2...3)
                }

                Section("Color") {
                    LazyVGrid(columns: [GridItem(.adaptive(minimum: 40), spacing: 10)], spacing: 10) {
                        ForEach(Color.financePalette, id: \.self) { hex in
                            Circle()
                                .fill(Color(hex: hex))
                                .frame(width: 34, height: 34)
                                .overlay {
                                    if selectedColorHex == hex {
                                        Image(systemName: "checkmark")
                                            .font(.caption.bold())
                                            .foregroundStyle(.white)
                                    }
                                }
                                .onTapGesture { selectedColorHex = hex }
                        }
                    }
                    .padding(.vertical, 4)
                }

                Section("Icono") {
                    LazyVGrid(columns: [GridItem(.adaptive(minimum: 44), spacing: 10)], spacing: 10) {
                        ForEach(iconOptions, id: \.self) { icon in
                            let isSelected = selectedIcon == icon
                            Button {
                                selectedIcon = icon
                            } label: {
                                ZStack {
                                    RoundedRectangle(cornerRadius: 10, style: .continuous)
                                        .fill(isSelected ? Color(hex: selectedColorHex).opacity(0.2) : Color(.systemGray6))
                                        .frame(width: 44, height: 44)
                                    Image(systemName: icon)
                                        .foregroundStyle(isSelected ? Color(hex: selectedColorHex) : Color.secondary)
                                }
                            }
                            .buttonStyle(.plain)
                        }
                    }
                    .padding(.vertical, 4)
                }
            }
            .navigationTitle(existingGoal == nil ? "Nueva meta" : "Editar meta")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancelar") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Guardar") { save() }
                        .fontWeight(.semibold)
                        .disabled(!isValid)
                }
            }
            .onAppear {
                if let goal = existingGoal {
                    name = goal.name
                    targetText = String(format: "%.2f", goal.targetAmount).replacingOccurrences(of: ".", with: ",")
                    hasDeadline = goal.deadline != nil
                    deadline = goal.deadline ?? deadline
                    selectedIcon = goal.icon
                    selectedColorHex = goal.colorHex
                    note = goal.note
                }
            }
        }
    }

    private func save() {
        let cleanedName = name.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !cleanedName.isEmpty, let target = CurrencyFormatter.parseAmount(targetText), target > 0 else { return }

        if let goal = existingGoal {
            goal.name = cleanedName
            goal.targetAmount = target
            goal.deadline = hasDeadline ? deadline : nil
            goal.icon = selectedIcon
            goal.colorHex = selectedColorHex
            goal.note = note.trimmingCharacters(in: .whitespacesAndNewlines)
        } else {
            let initial = max(CurrencyFormatter.parseAmount(initialText) ?? 0, 0)
            let newGoal = SavingsGoal(
                name: cleanedName,
                targetAmount: target,
                currentAmount: initial,
                deadline: hasDeadline ? deadline : nil,
                icon: selectedIcon,
                colorHex: selectedColorHex,
                note: note.trimmingCharacters(in: .whitespacesAndNewlines)
            )
            modelContext.insert(newGoal)
            if initial > 0 {
                let firstContribution = GoalContribution(amount: initial, date: Date(), note: "Aportación inicial", goal: newGoal)
                modelContext.insert(firstContribution)
            }
        }

        try? modelContext.save()
        dismiss()
    }
}
