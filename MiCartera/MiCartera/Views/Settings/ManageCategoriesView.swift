import SwiftData
import SwiftUI

struct ManageCategoriesView: View {
    @Environment(\.modelContext) private var modelContext
    @Query(sort: \Category.sortOrder) private var categories: [Category]

    @State private var showingAddCategory = false

    private var expenseCategories: [Category] {
        categories.filter { $0.kind == .expense || $0.kind == .both }
    }

    private var incomeCategories: [Category] {
        categories.filter { $0.kind == .income }
    }

    var body: some View {
        List {
            Section("Gastos") {
                ForEach(expenseCategories) { category in
                    categoryRow(category)
                }
                .onDelete { offsets in
                    deleteCategories(offsets, from: expenseCategories)
                }
            }

            Section("Ingresos") {
                ForEach(incomeCategories) { category in
                    categoryRow(category)
                }
                .onDelete { offsets in
                    deleteCategories(offsets, from: incomeCategories)
                }
            }
        }
        .navigationTitle("Categorías")
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button {
                    showingAddCategory = true
                } label: {
                    Image(systemName: "plus")
                }
                .accessibilityLabel("Nueva categoría")
            }
        }
        .sheet(isPresented: $showingAddCategory) {
            AddCategoryView(nextSortOrder: categories.count)
        }
    }

    private func categoryRow(_ category: Category) -> some View {
        HStack(spacing: 12) {
            CategoryBadge(icon: category.icon, color: category.color, size: 36)
            VStack(alignment: .leading, spacing: 2) {
                Text(category.name)
                    .font(.body)
                Text("\(category.transactions.count) movimientos")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
            Spacer()
            if category.isDefault {
                Text("Base")
                    .font(.caption2.weight(.medium))
                    .foregroundStyle(.secondary)
                    .padding(.horizontal, 8)
                    .padding(.vertical, 3)
                    .background(Color(.systemGray6), in: Capsule())
            }
        }
    }

    private func deleteCategories(_ offsets: IndexSet, from list: [Category]) {
        for index in offsets {
            modelContext.delete(list[index])
        }
        try? modelContext.save()
    }
}

private struct AddCategoryView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss

    let nextSortOrder: Int

    @State private var name = ""
    @State private var kind: CategoryKind = .expense
    @State private var selectedIcon = "tag.fill"
    @State private var selectedColorHex = Color.financePalette[0]

    private let iconOptions = [
        "cart.fill", "house.fill", "car.fill", "fork.knife", "cup.and.saucer.fill",
        "gamecontroller.fill", "heart.fill", "bolt.fill", "bag.fill", "airplane",
        "book.fill", "graduationcap.fill", "pawprint.fill", "gift.fill", "wrench.and.screwdriver.fill",
        "briefcase.fill", "laptopcomputer", "chart.line.uptrend.xyaxis", "repeat.circle.fill", "tag.fill"
    ]

    var body: some View {
        NavigationStack {
            Form {
                Section("Información") {
                    TextField("Nombre de la categoría", text: $name)
                    Picker("Tipo", selection: $kind) {
                        Text("Gasto").tag(CategoryKind.expense)
                        Text("Ingreso").tag(CategoryKind.income)
                        Text("Ambos").tag(CategoryKind.both)
                    }
                    .pickerStyle(.segmented)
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
                                .onTapGesture {
                                    selectedColorHex = hex
                                }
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
            .navigationTitle("Nueva categoría")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancelar") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Guardar") {
                        let cleaned = name.trimmingCharacters(in: .whitespacesAndNewlines)
                        guard !cleaned.isEmpty else { return }
                        let cat = Category(
                            name: cleaned,
                            icon: selectedIcon,
                            colorHex: selectedColorHex,
                            kind: kind,
                            isDefault: false,
                            sortOrder: nextSortOrder
                        )
                        modelContext.insert(cat)
                        try? modelContext.save()
                        dismiss()
                    }
                    .fontWeight(.semibold)
                    .disabled(name.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                }
            }
        }
    }
}
