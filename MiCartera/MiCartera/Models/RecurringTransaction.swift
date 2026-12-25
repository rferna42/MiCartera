import Foundation
import SwiftData

@Model
final class RecurringTransaction {
    var id: UUID = UUID()
    var title: String = ""
    var amount: Double = 0.0
    var typeRaw: String = TransactionType.expense.rawValue
    var frequencyRaw: String = RecurrenceFrequency.monthly.rawValue
    var startDate: Date = Date()
    var nextDueDate: Date = Date()
    var isActive: Bool = true
    var isSubscription: Bool = false
    var autoRecord: Bool = true
    var note: String = ""
    var category: Category?

    var type: TransactionType {
        get { TransactionType(rawValue: typeRaw) ?? .expense }
        set { typeRaw = newValue.rawValue }
    }

    var frequency: RecurrenceFrequency {
        get { RecurrenceFrequency(rawValue: frequencyRaw) ?? .monthly }
        set { frequencyRaw = newValue.rawValue }
    }

    var monthlyEquivalent: Double {
        amount * frequency.monthlyFactor
    }

    init(
        id: UUID = UUID(),
        title: String,
        amount: Double,
        type: TransactionType = .expense,
        frequency: RecurrenceFrequency = .monthly,
        startDate: Date = Date(),
        nextDueDate: Date? = nil,
        isActive: Bool = true,
        isSubscription: Bool = false,
        autoRecord: Bool = true,
        note: String = "",
        category: Category? = nil
    ) {
        self.id = id
        self.title = title
        self.amount = max(0, amount)
        self.typeRaw = type.rawValue
        self.frequencyRaw = frequency.rawValue
        self.startDate = startDate
        self.nextDueDate = nextDueDate ?? startDate
        self.isActive = isActive
        self.isSubscription = isSubscription
        self.autoRecord = autoRecord
        self.note = note
        self.category = category
    }
}
