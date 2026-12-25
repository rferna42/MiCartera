import Foundation
import SwiftData

@MainActor
enum RecurringService {
    /// Generates due Transaction entries for active recurring rules with `autoRecord == true`.
    /// Returns the number of generated transactions.
    @discardableResult
    static func processDueRecurring(in context: ModelContext, upTo referenceDate: Date = Date()) -> Int {
        let descriptor = FetchDescriptor<RecurringTransaction>()
        guard let rules = try? context.fetch(descriptor) else { return 0 }

        let calendar = Calendar.current
        let endOfToday = calendar.date(bySettingHour: 23, minute: 59, second: 59, of: referenceDate) ?? referenceDate
        var createdCount = 0

        for rule in rules where rule.isActive && rule.autoRecord {
            var guardIterations = 0
            while rule.nextDueDate <= endOfToday && guardIterations < 24 {
                let tx = Transaction(
                    title: rule.title,
                    amount: rule.amount,
                    type: rule.type,
                    date: rule.nextDueDate,
                    note: rule.note.isEmpty ? "Registrado automáticamente (\(rule.frequency.label.lowercased()))" : rule.note,
                    category: rule.category,
                    recurringRuleID: rule.id
                )
                context.insert(tx)
                rule.nextDueDate = rule.frequency.nextDate(after: rule.nextDueDate, calendar: calendar)
                createdCount += 1
                guardIterations += 1
            }
        }

        if createdCount > 0 {
            try? context.save()
        }
        return createdCount
    }

    static func recordNow(_ rule: RecurringTransaction, in context: ModelContext, date: Date = Date()) {
        let tx = Transaction(
            title: rule.title,
            amount: rule.amount,
            type: rule.type,
            date: date,
            note: rule.note.isEmpty ? "Pago recurrente (\(rule.frequency.label.lowercased()))" : rule.note,
            category: rule.category,
            recurringRuleID: rule.id
        )
        context.insert(tx)

        let calendar = Calendar.current
        if rule.nextDueDate <= date {
            rule.nextDueDate = rule.frequency.nextDate(after: rule.nextDueDate, calendar: calendar)
        }
        try? context.save()
    }
}
