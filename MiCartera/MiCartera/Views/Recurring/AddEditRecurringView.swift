import SwiftData
import SwiftUI

struct AddEditRecurringView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss
    @Query(sort: \Category.sortOrder) private var categories: [Category]
    @AppStorage("selectedCurrencyCode") private var currencyCode = CurrencyFormatter.defaultCurrencyCode

    let existingItem: RecurringTransaction?

    @State private var title = ""
    @State private var amountText = ""
    @State private var type: TransactionType = .expense
    @State private var frequency: RecurrenceFrequency = .monthly
    @State private var nextDueDate = Date()
    @State private var isSubscription = true
    @State private var isActive = true
    @State private var autoRecord = false
    @State private var selectedCategory: Category? = nil
    @State private var note = ""

    init(item: RecurringTransaction? = nil) {
        self.existingItem = item
    }

    private var availableCategories: [Category] {
        categories.filter { $0.kind.matches(type) }
    }

    private var isValid: Bool {
        !title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
        && (CurrencyFormatter.parseAmount(amountText) ?? 0) > 0
    }

    var body: some View {
        NavigationStack {
            Form {
                Section("Tipo e importe") {
                    Picker("Tipo", selection: $type) {
                        ForEach(TransactionType.allCases) { t in
                            Text(t.label).tag(t)
                        }
                    }
                    .pickerStyle(.segmented)
                    .onChange(of: type) { _, newValue in
                        if newValue == .income {
                            isSubscription = false
                        }
                        if let current = selectedCategory, !current.kind.matches(newValue) {
                            selectedCategory = availableCategories.first
                        }
                    }

                    TextField("Concepto (ej. Netflix, Alquiler, Nómina)", text: $title)

                    HStack {
                        Text("Importe")
                        Spacer()
                        TextField("0,00", text: $amountText)
                            .keyboardType(.decimalPad)
                            .multilineTextAlignment(.trailing)
                            .monospacedDigit()
                            .font(.headline)
                        Text(CurrencyFormatter.symbol(for: currencyCode))
                            .foregroundStyle(.secondary)
                    }
                }

                Section("Periodicidad") {
                    Picker("Frecuencia", selection: $frequency) {
                        ForEach(RecurrenceFrequency.allCases) { freq in
                            Text(freq.label).tag(freq)
                        }
                    }

                    DatePicker("Próximo cargo / cobro", selection: $nextDueDate, displayedComponents: .date)

                    if type == .expense {
                        Toggle("Es una suscripción", isOn: $isSubscription)
                    }

                    Toggle("Activo", isOn: $isActive)
                    Toggle("Registrar automáticamente al vencer", isOn: $autoRecord)
                }

                Section("Categoría y nota") {
                    Picker("Categoría", selection: $selectedCategory) {
                        Text("Sin categoría").tag(Optional<Category>.none)
                        ForEach(availableCategories) { category in
                            Label(category.name, systemImage: category.icon)
                                .tag(Optional(category))
                        }
                    }

                    TextField("Nota opcional", text: $note, axis: .vertical)
                        .lineLimit(2...3)
                }

                if existingItem != nil {
                    Section {
                        Button(role: .destructive) {
                            if let item = existingItem {
                                modelContext.delete(item)
                                try? modelContext.save()
                            }
                            dismiss()
                        } label: {
                            HStack {
                                Spacer()
                                Label("Eliminar recurrente", systemImage: "trash")
                                Spacer()
                            }
                        }
                    }
                }
            }
            .navigationTitle(existingItem == nil ? "Nuevo recurrente" : "Editar recurrente")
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
                if let item = existingItem {
                    title = item.title
                    amountText = String(format: "%.2f", item.amount).replacingOccurrences(of: ".", with: ",")
                    type = item.type
                    frequency = item.frequency
                    nextDueDate = item.nextDueDate
                    isSubscription = item.isSubscription
                    isActive = item.isActive
                    autoRecord = item.autoRecord
                    selectedCategory = item.category
                    note = item.note
                } else {
                    selectedCategory = availableCategories.first(where: { $0.name == "Suscripciones" }) ?? availableCategories.first
                }
            }
        }
    }

    private func save() {
        let cleanedTitle = title.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !cleanedTitle.isEmpty, let amount = CurrencyFormatter.parseAmount(amountText), amount > 0 else { return }

        if let item = existingItem {
            item.title = cleanedTitle
            item.amount = amount
            item.type = type
            item.frequency = frequency
            item.nextDueDate = nextDueDate
            item.isSubscription = type == .expense ? isSubscription : false
            item.isActive = isActive
            item.autoRecord = autoRecord
            item.category = selectedCategory
            item.note = note.trimmingCharacters(in: .whitespacesAndNewlines)
        } else {
            let newItem = RecurringTransaction(
                title: cleanedTitle,
                amount: amount,
                type: type,
                frequency: frequency,
                startDate: nextDueDate,
                nextDueDate: nextDueDate,
                isActive: isActive,
                isSubscription: type == .expense ? isSubscription : false,
                autoRecord: autoRecord,
                note: note.trimmingCharacters(in: .whitespacesAndNewlines),
                category: selectedCategory
            )
            modelContext.insert(newItem)
        }

        try? modelContext.save()
        dismiss()
    }
}
