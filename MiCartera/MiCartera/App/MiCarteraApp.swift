import SwiftData
import SwiftUI

@main
struct MiCarteraApp: App {
    @StateObject private var lockManager = AppLockManager()
    @Environment(\.scenePhase) private var scenePhase

    let sharedModelContainer: ModelContainer = {
        let schema = Schema([
            Transaction.self,
            Category.self,
            Budget.self,
            SavingsGoal.self,
            GoalContribution.self,
            RecurringTransaction.self
        ])
        let modelConfiguration = ModelConfiguration(schema: schema, isStoredInMemoryOnly: false)

        do {
            return try ModelContainer(for: schema, configurations: [modelConfiguration])
        } catch {
            fatalError("No se pudo inicializar SwiftData ModelContainer: \(error)")
        }
    }()

    var body: some Scene {
        WindowGroup {
            ZStack {
                ContentView()
                    .modelContainer(sharedModelContainer)
                    .environmentObject(lockManager)
                    .task {
                        let context = sharedModelContainer.mainContext
                        SampleDataService.seedDefaultCategoriesIfNeeded(in: context)
                        RecurringService.processDueRecurring(in: context)
                        lockManager.lockIfEnabled()
                        if !lockManager.isUnlocked {
                            lockManager.authenticate()
                        }
                    }
                    .onChange(of: scenePhase) { _, newPhase in
                        switch newPhase {
                        case .active:
                            RecurringService.processDueRecurring(in: sharedModelContainer.mainContext)
                        case .background:
                            lockManager.lockIfEnabled()
                        default:
                            break
                        }
                    }

                if !lockManager.isUnlocked {
                    LockScreenView(lockManager: lockManager)
                        .transition(.opacity)
                        .zIndex(10)
                }
            }
        }
    }
}

private struct LockScreenView: View {
    @ObservedObject var lockManager: AppLockManager

    var body: some View {
        ZStack {
            Color(.systemBackground).ignoresSafeArea()

            VStack(spacing: 22) {
                Image(systemName: "lock.shield.fill")
                    .font(.system(size: 56))
                    .foregroundStyle(Color.accentColor)

                Text("MiCartera")
                    .font(.largeTitle.bold())

                Text("Tus datos financieros están protegidos.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)

                if let error = lockManager.lastError {
                    Text(error)
                        .font(.caption)
                        .foregroundStyle(Color.appExpense)
                        .multilineTextAlignment(.center)
                        .padding(.horizontal, 32)
                }

                Button {
                    lockManager.authenticate()
                } label: {
                    Label("Desbloquear", systemImage: "faceid")
                        .font(.headline)
                        .frame(minWidth: 200)
                        .padding(.vertical, 6)
                }
                .buttonStyle(.borderedProminent)
                .padding(.top, 8)
            }
            .padding()
        }
    }
}
