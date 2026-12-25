import Foundation
import SwiftData

@Model
final class Transaction {
    var id: UUID = UUID()
    var title: String = ""
    var amount: Double = 0.0
    var typeRaw: String = TransactionType.expense.rawValue
    var date: Date = Date()
    var note: String = ""
    var category: Category?
    var recurringRuleID: UUID?

    var type: TransactionType {
        get { TransactionType(rawValue: typeRaw) ?? .expense }
        set { typeRaw = newValue.rawValue }
    }

    var signedAmount: Double {
        type == .income ? amount : -amount
    }

    init(
        id: UUID = UUID(),
        title: String,
        amount: Double,
        type: TransactionType,
        date: Date = Date(),
        note: String = "",
        category: Category? = nil,
        recurringRuleID: UUID? = nil
    ) {
        self.id = id
        self.title = title
        self.amount = max(0, amount)
        self.typeRaw = type.rawValue
        self.date = date
        self.note = note
        self.category = category
        self.recurringRuleID = recurringRuleID
    }
}
