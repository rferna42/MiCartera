import SwiftData
import SwiftUI

struct AddEditTransactionView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss
    @Query(sort: \Category.sortOrder) private var categories: [Category]

    @AppStorage("selectedCurrencyCode") private var currencyCode = CurrencyFormatter.defaultCurrencyCode

    let existingTransaction: Transaction?
    let defaultDate: Date

    @State private var type: TransactionType = .expense
    @State private var amountText: String = ""
    @State private var title: String = ""
    @State private var date: Date = Date()
    @State private var note: String = ""
    @State private var selectedCategory: Category? = nil
    @State private var showingValidationError = false
    @State private var savedFeedbackTrigger = false

    init(transaction: Transaction? = nil, defaultDate: Date = Date()) {
        self.existingTransaction = transaction
        self.defaultDate = defaultDate
    }

    private var availableCategories: [Category] {
        categories.filter { $0.kind.matches(type) }
    }

    private var parsedAmount: Double? {
        CurrencyFormatter.parseAmount(amountText)
    }

    private var isValid: Bool {
        guard let amount = parsedAmount, amount > 0 else { return false }
        return !title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
    }

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    Picker("Tipo", selection: $type) {
                        ForEach(TransactionType.allCases) { item in
                            Text(item.label).tag(item)
                        }
                    }
                    .pickerStyle(.segmented)
                    .onChange(of: type) { _, _ in
                        if let current = selectedCategory, !current.kind.matches(type) {
                            selectedCategory = availableCategories.first
                        }
                    }

                    HStack(alignment: .firstTextBaseline, spacing: 6) {
                        Text(CurrencyFormatter.symbol(for: currencyCode))
                            .font(.title.weight(.semibold))
                            .foregroundStyle(.secondary)
                        TextField("0,00", text: $amountText)
                            .font(.system(size: 36, weight: .bold, design: .rounded))
                            .keyboardType(.decimalPad)
                            .monospacedDigit()
                            .foregroundStyle(type == .income ? Color.appIncome : Color.primary)
                    }
                    .padding(.vertical, 6)
                }

                Section("Detalles") {
                    TextField("Concepto (ej. Supermercado)", text: $title)
                    DatePicker("Fecha", selection: $date, displayedComponents: [.date, .hourAndMinute])
                    TextField("Nota opcional", text: $note, axis: .vertical)
                        .lineLimit(2...4)
                }

                Section("Categoría") {
                    if availableCategories.isEmpty {
                        Text("No hay categorías disponibles para este tipo.")
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                    } else {
                        LazyVGrid(columns: [GridItem(.adaptive(minimum: 84), spacing: 10)], spacing: 12) {
                            ForEach(availableCategories) { category in
                                let isSelected = selectedCategory?.id == category.id
                                Button {
                                    withAnimation(.snappy) {
                                        selectedCategory = category
                                    }
                                } label: {
                                    VStack(spacing: 6) {
                                        ZStack {
                                            Circle()
                                                .fill(category.color.opacity(isSelected ? 0.95 : 0.16))
                                                .frame(width: 44, height: 44)
                                            Image(systemName: category.icon)
                                                .font(.system(size: 18, weight: .semibold))
                                                .foregroundStyle(isSelected ? Color.white : category.color)
                                        }
                                        Text(category.name)
                                            .font(.caption2.weight(isSelected ? .semibold : .regular))
                                            .foregroundStyle(isSelected ? Color.primary : Color.secondary)
                                            .lineLimit(1)
                                    }
                                    .frame(maxWidth: .infinity)
                                    .padding(.vertical, 6)
                                    .background(
                                        RoundedRectangle(cornerRadius: 12, style: .continuous)
                                            .stroke(isSelected ? category.color : Color.clear, lineWidth: 1.5)
                                    )
                                }
                                .buttonStyle(.plain)
                            }
                        }
                        .padding(.vertical, 4)
                    }
                }

                if existingTransaction != nil {
                    Section {
                        Button(role: .destructive) {
                            if let tx = existingTransaction {
                                modelContext.delete(tx)
                                try? modelContext.save()
                            }
                            dismiss()
                        } label: {
                            HStack {
                                Spacer()
                                Label("Eliminar movimiento", systemImage: "trash")
                                Spacer()
                            }
                        }
                    }
                }
            }
            .navigationTitle(existingTransaction == nil ? "Nuevo movimiento" : "Editar movimiento")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancelar") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Guardar") {
                        save()
                    }
                    .fontWeight(.semibold)
                    .disabled(!isValid)
                }
            }
            .sensoryFeedback(.success, trigger: savedFeedbackTrigger)
            .alert("Revisa los datos", isPresented: $showingValidationError) {
                Button("OK", role: .cancel) {}
            } message: {
                Text("Introduce un importe válido mayor que cero y un concepto.")
            }
            .onAppear {
                loadInitialValues()
            }
        }
    }

    private func loadInitialValues() {
        if let tx = existingTransaction {
            type = tx.type
            amountText = String(format: "%.2f", tx.amount).replacingOccurrences(of: ".", with: ",")
            title = tx.title
            date = tx.date
            note = tx.note
            selectedCategory = tx.category
        } else {
            date = defaultDate
            selectedCategory = availableCategories.first
        }
    }

    private func save() {
        guard let amount = parsedAmount, amount > 0 else {
            showingValidationError = true
            return
        }
        let cleanedTitle = title.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !cleanedTitle.isEmpty else {
            showingValidationError = true
            return
        }

        if let tx = existingTransaction {
            tx.title = cleanedTitle
            tx.amount = amount
            tx.type = type
            tx.date = date
            tx.note = note.trimmingCharacters(in: .whitespacesAndNewlines)
            tx.category = selectedCategory
        } else {
            let newTx = Transaction(
                title: cleanedTitle,
                amount: amount,
                type: type,
                date: date,
                note: note.trimmingCharacters(in: .whitespacesAndNewlines),
                category: selectedCategory
            )
            modelContext.insert(newTx)
        }

        try? modelContext.save()
        savedFeedbackTrigger.toggle()
        dismiss()
    }
}
