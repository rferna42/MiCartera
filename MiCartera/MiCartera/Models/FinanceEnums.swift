import Foundation

enum TransactionType: String, CaseIterable, Identifiable, Codable {
    case expense = "expense"
    case income = "income"

    var id: String { rawValue }

    var label: String {
        switch self {
        case .expense: return "Gasto"
        case .income: return "Ingreso"
        }
    }

    var systemImage: String {
        switch self {
        case .expense: return "arrow.down.right"
        case .income: return "arrow.up.right"
        }
    }

    var sign: String {
        switch self {
        case .expense: return "-"
        case .income: return "+"
        }
    }
}

enum CategoryKind: String, CaseIterable, Identifiable, Codable {
    case expense = "expense"
    case income = "income"
    case both = "both"

    var id: String { rawValue }

    var label: String {
        switch self {
        case .expense: return "Gastos"
        case .income: return "Ingresos"
        case .both: return "Ambos"
        }
    }

    func matches(_ transactionType: TransactionType) -> Bool {
        switch self {
        case .both: return true
        case .expense: return transactionType == .expense
        case .income: return transactionType == .income
        }
    }
}

enum RecurrenceFrequency: String, CaseIterable, Identifiable, Codable {
    case weekly = "weekly"
    case biweekly = "biweekly"
    case monthly = "monthly"
    case quarterly = "quarterly"
    case yearly = "yearly"

    var id: String { rawValue }

    var label: String {
        switch self {
        case .weekly: return "Semanal"
        case .biweekly: return "Quincenal"
        case .monthly: return "Mensual"
        case .quarterly: return "Trimestral"
        case .yearly: return "Anual"
        }
    }

    /// Approximate monthly equivalent used to compare recurring commitments on one scale.
    var monthlyFactor: Double {
        switch self {
        case .weekly: return 52.0 / 12.0
        case .biweekly: return 26.0 / 12.0
        case .monthly: return 1.0
        case .quarterly: return 1.0 / 3.0
        case .yearly: return 1.0 / 12.0
        }
    }

    func nextDate(after date: Date, calendar: Calendar = .current) -> Date {
        switch self {
        case .weekly:
            return calendar.date(byAdding: .day, value: 7, to: date) ?? date
        case .biweekly:
            return calendar.date(byAdding: .day, value: 14, to: date) ?? date
        case .monthly:
            return calendar.date(byAdding: .month, value: 1, to: date) ?? date
        case .quarterly:
            return calendar.date(byAdding: .month, value: 3, to: date) ?? date
        case .yearly:
            return calendar.date(byAdding: .year, value: 1, to: date) ?? date
        }
    }
}
