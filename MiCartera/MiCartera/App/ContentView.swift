import SwiftUI

enum AppTab: Int, Hashable {
    case dashboard
    case transactions
    case budgets
    case goals
    case recurring
}

struct ContentView: View {
    @State private var selectedTab: AppTab = .dashboard
    @State private var selectedMonth: Date = Date().startOfMonth
    @State private var showingQuickAdd = false
    @State private var showingSettings = false

    var body: some View {
        TabView(selection: $selectedTab) {
            DashboardView(
                selectedMonth: $selectedMonth,
                onOpenTab: { tab in selectedTab = tab },
                onQuickAdd: { showingQuickAdd = true },
                onOpenSettings: { showingSettings = true }
            )
            .tabItem {
                Label("Resumen", systemImage: "chart.pie.fill")
            }
            .tag(AppTab.dashboard)

            TransactionsView(
                selectedMonth: $selectedMonth,
                onQuickAdd: { showingQuickAdd = true }
            )
            .tabItem {
                Label("Movimientos", systemImage: "list.bullet.rectangle.portrait.fill")
            }
            .tag(AppTab.transactions)

            BudgetsView(selectedMonth: $selectedMonth)
                .tabItem {
                    Label("Presupuestos", systemImage: "slider.horizontal.3")
                }
                .tag(AppTab.budgets)

            GoalsView()
                .tabItem {
                    Label("Metas", systemImage: "target")
                }
                .tag(AppTab.goals)

            RecurringView()
                .tabItem {
                    Label("Fijos", systemImage: "repeat.circle.fill")
                }
                .tag(AppTab.recurring)
        }
        .sheet(isPresented: $showingQuickAdd) {
            AddEditTransactionView(defaultDate: selectedMonth.isSameMonth(as: Date()) ? Date() : selectedMonth)
        }
        .sheet(isPresented: $showingSettings) {
            SettingsView()
        }
    }
}
