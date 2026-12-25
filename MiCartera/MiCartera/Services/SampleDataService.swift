import Foundation
import SwiftData

@MainActor
enum SampleDataService {
    static let defaultCategoryDefinitions: [(name: String, icon: String, colorHex: String, kind: CategoryKind)] = [
        // Gastos
        ("Alimentación", "cart.fill", "#FF9F0A", .expense),
        ("Vivienda", "house.fill", "#5E5CE6", .expense),
        ("Transporte", "car.fill", "#0A84FF", .expense),
        ("Restaurantes", "fork.knife", "#FF6B6B", .expense),
        ("Ocio", "gamecontroller.fill", "#AF52DE", .expense),
        ("Salud", "heart.fill", "#FF2D55", .expense),
        ("Suscripciones", "repeat.circle.fill", "#30B0C7", .expense),
        ("Ropa y compras", "bag.fill", "#A2845E", .expense),
        ("Suministros", "bolt.fill", "#FF9F0A", .expense),
        ("Otros gastos", "ellipsis.circle.fill", "#636E72", .expense),
        // Ingresos
        ("Nómina", "briefcase.fill", "#00B894", .income),
        ("Freelance", "laptopcomputer", "#34C759", .income),
        ("Inversiones", "chart.line.uptrend.xyaxis", "#0A84FF", .income),
        ("Otros ingresos", "plus.circle.fill", "#30B0C7", .income)
    ]

    static func seedDefaultCategoriesIfNeeded(in context: ModelContext) {
        let descriptor = FetchDescriptor<Category>()
        let existingCount = (try? context.fetchCount(descriptor)) ?? 0
        guard existingCount == 0 else { return }

        for (index, item) in defaultCategoryDefinitions.enumerated() {
            let category = Category(
                name: item.name,
                icon: item.icon,
                colorHex: item.colorHex,
                kind: item.kind,
                isDefault: true,
                sortOrder: index
            )
            context.insert(category)
        }
        try? context.save()
    }

    static func loadDemoData(in context: ModelContext) {
        seedDefaultCategoriesIfNeeded(in: context)

        let descriptor = FetchDescriptor<Category>()
        let categories = (try? context.fetch(descriptor)) ?? []
        func cat(_ name: String) -> Category? {
            categories.first { $0.name == name }
        }

        let calendar = Calendar.current
        let now = Date()

        func date(monthsAgo: Int, day: Int) -> Date {
            let base = calendar.date(byAdding: .month, value: -monthsAgo, to: now) ?? now
            var comps = calendar.dateComponents([.year, .month], from: base)
            comps.day = min(day, 28)
            comps.hour = 12
            return calendar.date(from: comps) ?? base
        }

        // Movimientos de los últimos 4 meses
        for monthsAgo in 0...3 {
            let salary = Transaction(
                title: "Nómina mensual",
                amount: 2450,
                type: .income,
                date: date(monthsAgo: monthsAgo, day: 1),
                category: cat("Nómina")
            )
            let rent = Transaction(
                title: "Alquiler piso",
                amount: 850,
                type: .expense,
                date: date(monthsAgo: monthsAgo, day: 2),
                category: cat("Vivienda")
            )
            let groceries1 = Transaction(
                title: "Compra semanal supermercado",
                amount: 92.40 + Double(monthsAgo * 5),
                type: .expense,
                date: date(monthsAgo: monthsAgo, day: 5),
                category: cat("Alimentación")
            )
            let groceries2 = Transaction(
                title: "Frutería y mercado",
                amount: 46.80,
                type: .expense,
                date: date(monthsAgo: monthsAgo, day: 14),
                category: cat("Alimentación")
            )
            let utilities = Transaction(
                title: "Luz e Internet",
                amount: 78.50 + Double(monthsAgo == 1 ? 14 : 0),
                type: .expense,
                date: date(monthsAgo: monthsAgo, day: 8),
                category: cat("Suministros")
            )
            let transport = Transaction(
                title: "Abono transporte",
                amount: 38.00,
                type: .expense,
                date: date(monthsAgo: monthsAgo, day: 6),
                category: cat("Transporte")
            )
            let dining = Transaction(
                title: "Cena con amigos",
                amount: 54.00 + Double((monthsAgo % 2) * 18),
                type: .expense,
                date: date(monthsAgo: monthsAgo, day: 16),
                category: cat("Restaurantes")
            )
            let netflix = Transaction(
                title: "Netflix",
                amount: 12.99,
                type: .expense,
                date: date(monthsAgo: monthsAgo, day: 10),
                category: cat("Suscripciones")
            )
            let spotify = Transaction(
                title: "Spotify Premium",
                amount: 10.99,
                type: .expense,
                date: date(monthsAgo: monthsAgo, day: 12),
                category: cat("Suscripciones")
            )

            [salary, rent, groceries1, groceries2, utilities, transport, dining, netflix, spotify].forEach {
                context.insert($0)
            }

            if monthsAgo == 0 {
                context.insert(Transaction(
                    title: "Proyecto freelance",
                    amount: 380,
                    type: .income,
                    date: date(monthsAgo: 0, day: 11),
                    note: "Diseño web pequeño",
                    category: cat("Freelance")
                ))
                context.insert(Transaction(
                    title: "Gimnasio",
                    amount: 39.90,
                    type: .expense,
                    date: date(monthsAgo: 0, day: 4),
                    category: cat("Salud")
                ))
                context.insert(Transaction(
                    title: "Cine y palomitas",
                    amount: 24.50,
                    type: .expense,
                    date: date(monthsAgo: 0, day: 19),
                    category: cat("Ocio")
                ))
                context.insert(Transaction(
                    title: "Supermercado",
                    amount: 118.20,
                    type: .expense,
                    date: date(monthsAgo: 0, day: 21),
                    category: cat("Alimentación")
                ))
            }
        }

        // Presupuestos mensuales
        let m = now.monthNumber
        let y = now.yearNumber
        let existingBudgets = (try? context.fetchCount(FetchDescriptor<Budget>())) ?? 0
        if existingBudgets == 0 {
            let budgets: [(String, Double)] = [
                ("Alimentación", 320),
                ("Restaurantes", 150),
                ("Ocio", 120),
                ("Transporte", 90),
                ("Suscripciones", 60),
                ("Vivienda", 900)
            ]
            for (name, limit) in budgets {
                if let category = cat(name) {
                    context.insert(Budget(category: category, amountLimit: limit, month: m, year: y, alertThreshold: 0.8, isRecurringMonthly: true))
                }
            }
        }

        // Metas de ahorro
        let existingGoals = (try? context.fetchCount(FetchDescriptor<SavingsGoal>())) ?? 0
        if existingGoals == 0 {
            let emergency = SavingsGoal(
                name: "Fondo de emergencia",
                targetAmount: 6000,
                currentAmount: 3850,
                deadline: calendar.date(byAdding: .month, value: 8, to: now),
                icon: "shield.fill",
                colorHex: "#00B894",
                note: "Equivalente a 4 meses de gastos básicos"
            )
            let trip = SavingsGoal(
                name: "Viaje a Japón",
                targetAmount: 3200,
                currentAmount: 1450,
                deadline: calendar.date(byAdding: .month, value: 11, to: now),
                icon: "airplane",
                colorHex: "#0A84FF",
                note: "Vuelos y hoteles"
            )
            let mac = SavingsGoal(
                name: "Nuevo portátil",
                targetAmount: 1500,
                currentAmount: 1120,
                deadline: calendar.date(byAdding: .month, value: 4, to: now),
                icon: "laptopcomputer",
                colorHex: "#5E5CE6"
            )
            [emergency, trip, mac].forEach { context.insert($0) }

            context.insert(GoalContribution(amount: 600, date: date(monthsAgo: 1, day: 2), note: "Aportación mensual", goal: emergency))
            context.insert(GoalContribution(amount: 500, date: date(monthsAgo: 0, day: 2), note: "Aportación mensual", goal: emergency))
            context.insert(GoalContribution(amount: 350, date: date(monthsAgo: 0, day: 3), note: "Ahorro viaje", goal: trip))
            context.insert(GoalContribution(amount: 220, date: date(monthsAgo: 0, day: 12), note: "Extra freelance", goal: mac))
        }

        // Recurrentes y suscripciones
        let existingRecurring = (try? context.fetchCount(FetchDescriptor<RecurringTransaction>())) ?? 0
        if existingRecurring == 0 {
            let nextMonth = calendar.date(byAdding: .day, value: 5, to: now) ?? now
            let items = [
                RecurringTransaction(title: "Nómina mensual", amount: 2450, type: .income, frequency: .monthly, startDate: now, nextDueDate: calendar.date(byAdding: .day, value: 7, to: now), isSubscription: false, autoRecord: false, category: cat("Nómina")),
                RecurringTransaction(title: "Alquiler piso", amount: 850, type: .expense, frequency: .monthly, startDate: now, nextDueDate: calendar.date(byAdding: .day, value: 8, to: now), isSubscription: false, autoRecord: false, category: cat("Vivienda")),
                RecurringTransaction(title: "Netflix", amount: 12.99, type: .expense, frequency: .monthly, startDate: now, nextDueDate: nextMonth, isSubscription: true, autoRecord: false, category: cat("Suscripciones")),
                RecurringTransaction(title: "Spotify Premium", amount: 10.99, type: .expense, frequency: .monthly, startDate: now, nextDueDate: calendar.date(byAdding: .day, value: 11, to: now), isSubscription: true, autoRecord: false, category: cat("Suscripciones")),
                RecurringTransaction(title: "iCloud+ 2TB", amount: 9.99, type: .expense, frequency: .monthly, startDate: now, nextDueDate: calendar.date(byAdding: .day, value: 15, to: now), isSubscription: true, autoRecord: false, category: cat("Suscripciones")),
                RecurringTransaction(title: "Gimnasio", amount: 39.90, type: .expense, frequency: .monthly, startDate: now, nextDueDate: calendar.date(byAdding: .day, value: 10, to: now), isSubscription: true, autoRecord: false, category: cat("Salud"))
            ]
            items.forEach { context.insert($0) }
        }

        try? context.save()
    }

    static func clearAllData(in context: ModelContext, reseedCategories: Bool = true) {
        do {
            try context.delete(model: Transaction.self)
            try context.delete(model: Budget.self)
            try context.delete(model: GoalContribution.self)
            try context.delete(model: SavingsGoal.self)
            try context.delete(model: RecurringTransaction.self)
            try context.delete(model: Category.self)
            try context.save()
        } catch {
            print("Error clearing data: \(error)")
        }

        if reseedCategories {
            seedDefaultCategoriesIfNeeded(in: context)
        }
    }
}
