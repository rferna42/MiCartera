import SwiftData
import SwiftUI

struct AddEditBudgetView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss
    @Query(sort: \Category.sortOrder) private var categories: [Category]

    @AppStorage("selectedCurrencyCode") private var currencyCode = CurrencyFormatter.defaultCurrencyCode

    let existingBudget: Budget?
    let month: Int
    let year: Int

    @State private var selectedCategory: Category? = nil
    @State private var limitText = ""
    @State private var alertThreshold: Double = 0.8
    @State private var isRecurringMonthly = true

    init(budget: Budget? = nil, month: Int, year: Int) {
        self.existingBudget = budget
        self.month = month
        self.year = year
    }

    private var expenseCategories: [Category] {
        categories.filter { $0.kind.matches(.expense) }
    }

    private var parsedLimit: Double? {
        CurrencyFormatter.parseAmount(limitText)
    }

    private var isValid: Bool {
        selectedCategory != nil && (parsedLimit ?? 0) > 0
    }

    var body: some View {
        NavigationStack {
            Form {
                Section("Categoría y límite") {
                    Picker("Categoría", selection: $selectedCategory) {
                        Text("Selecciona una categoría").tag(Optional<Category>.none)
                        ForEach(expenseCategories) { category in
                            Label(category.name, systemImage: category.icon)
                                .tag(Optional(category))
                        }
                    }

                    HStack {
                        Text("Límite mensual")
                        Spacer()
                        TextField("0,00", text: $limitText)
                            .keyboardType(.decimalPad)
                            .multilineTextAlignment(.trailing)
                            .monospacedDigit()
                            .font(.headline)
                        Text(CurrencyFormatter.symbol(for: currencyCode))
                            .foregroundStyle(.secondary)
                    }
                }

                Section {
                    Toggle("Repetir cada mes", isOn: $isRecurringMonthly)

                    VStack(alignment: .leading, spacing: 8) {
                        HStack {
                            Text("Aviso visual al llegar al")
                            Spacer()
                            Text("\(Int(alertThreshold * 100))%")
                                .font(.subheadline.weight(.bold))
                                .monospacedDigit()
                                .foregroundStyle(Color.appWarning)
                        }
                        Slider(value: $alertThreshold, in: 0.5...0.95, step: 0.05)
                    }
                } header: {
                    Text("Configuración")
                } footer: {
                    Text("Cuando superes este porcentaje, el presupuesto se marcará en color ámbar para ayudarte a controlar el gasto.")
                }

                if existingBudget != nil {
                    Section {
                        Button(role: .destructive) {
                            if let budget = existingBudget {
                                modelContext.delete(budget)
                                try? modelContext.save()
                            }
                            dismiss()
                        } label: {
                            HStack {
                                Spacer()
                                Label("Eliminar presupuesto", systemImage: "trash")
                                Spacer()
                            }
                        }
                    }
                }
            }
            .navigationTitle(existingBudget == nil ? "Nuevo presupuesto" : "Editar presupuesto")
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
                if let budget = existingBudget {
                    selectedCategory = budget.category
                    limitText = String(format: "%.2f", budget.amountLimit).replacingOccurrences(of: ".", with: ",")
                    alertThreshold = budget.alertThreshold
                    isRecurringMonthly = budget.isRecurringMonthly
                } else {
                    selectedCategory = expenseCategories.first
                }
            }
        }
    }

    private func save() {
        guard let category = selectedCategory, let limit = parsedLimit, limit > 0 else { return }

        if let budget = existingBudget {
            budget.category = category
            budget.amountLimit = limit
            budget.alertThreshold = alertThreshold
            budget.isRecurringMonthly = isRecurringMonthly
        } else {
            let newBudget = Budget(
                category: category,
                amountLimit: limit,
                month: month,
                year: year,
                alertThreshold: alertThreshold,
                isRecurringMonthly: isRecurringMonthly
            )
            modelContext.insert(newBudget)
        }

        try? modelContext.save()
        dismiss()
    }
}
