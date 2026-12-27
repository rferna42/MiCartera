import SwiftData
import SwiftUI

struct SettingsView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss
    @EnvironmentObject private var lockManager: AppLockManager

    @AppStorage("selectedCurrencyCode") private var currencyCode = CurrencyFormatter.defaultCurrencyCode
    @AppStorage("biometricLockEnabled") private var biometricLockEnabled = false
    @AppStorage("monthStartDay") private var monthStartDay = 1

    @State private var showingDemoConfirmation = false
    @State private var showingClearConfirmation = false
    @State private var feedbackMessage: String? = nil

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    Picker("Inicio del mes financiero", selection: $monthStartDay) {
                        ForEach(1...28, id: \.self) { day in
                            Text("Día \(day)\(day == 1 ? " (mes natural)" : day == 25 ? " (ideal nómina 25)" : "")")
                                .tag(day)
                        }
                    }

                    Picker("Moneda principal", selection: $currencyCode) {
                        ForEach(CurrencyFormatter.supportedCurrencies, id: \.code) { currency in
                            Text(currency.name).tag(currency.code)
                        }
                    }

                    Toggle(isOn: $biometricLockEnabled) {
                        Label("Bloqueo con Face ID / código", systemImage: "faceid")
                    }
                    .onChange(of: biometricLockEnabled) { _, newValue in
                        if !newValue {
                            lockManager.isUnlocked = true
                        }
                    }
                }

                Section("Organización") {
                    NavigationLink {
                        ManageCategoriesView()
                    } label: {
                        Label("Gestionar categorías", systemImage: "tag.fill")
                    }
                }

                Section {
                    Button {
                        showingDemoConfirmation = true
                    } label: {
                        Label("Cargar datos de ejemplo", systemImage: "sparkles")
                    }

                    Button(role: .destructive) {
                        showingClearConfirmation = true
                    } label: {
                        Label("Borrar todos los datos", systemImage: "trash.fill")
                    }
                } header: {
                    Text("Datos locales")
                } footer: {
                    Text("Todos tus datos se almacenan exclusivamente en tu iPhone mediante SwiftData. No se envían a ningún servidor externo.")
                }

                Section("Acerca de") {
                    HStack {
                        Text("Aplicación")
                        Spacer()
                        Text("MiCartera")
                            .foregroundStyle(.secondary)
                    }
                    HStack {
                        Text("Versión")
                        Spacer()
                        Text("1.0.0")
                            .foregroundStyle(.secondary)
                    }
                    HStack {
                        Text("Privacidad")
                        Spacer()
                        Label("100% local", systemImage: "lock.fill")
                            .font(.subheadline)
                            .foregroundStyle(Color.appIncome)
                    }
                }
            }
            .navigationTitle("Ajustes")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Listo") { dismiss() }
                }
            }
            .confirmationDialog(
                "¿Cargar datos de ejemplo?",
                isPresented: $showingDemoConfirmation,
                titleVisibility: .visible
            ) {
                Button("Cargar datos de ejemplo") {
                    SampleDataService.loadDemoData(in: modelContext)
                    feedbackMessage = "Se han añadido movimientos, presupuestos, metas y suscripciones de ejemplo."
                }
                Button("Cancelar", role: .cancel) {}
            } message: {
                Text("Se añadirán datos de prueba para que puedas explorar todas las pantallas y gráficos.")
            }
            .confirmationDialog(
                "¿Borrar todos los datos?",
                isPresented: $showingClearConfirmation,
                titleVisibility: .visible
            ) {
                Button("Borrar todo", role: .destructive) {
                    SampleDataService.clearAllData(in: modelContext, reseedCategories: true)
                    feedbackMessage = "Se han eliminado todos los datos y restaurado las categorías predeterminadas."
                }
                Button("Cancelar", role: .cancel) {}
            } message: {
                Text("Esta acción eliminará permanentemente tus movimientos, presupuestos, metas y gastos fijos.")
            }
            .alert("Listo", isPresented: Binding(
                get: { feedbackMessage != nil },
                set: { if !$0 { feedbackMessage = nil } }
            )) {
                Button("OK", role: .cancel) {}
            } message: {
                Text(feedbackMessage ?? "")
            }
        }
    }
}
