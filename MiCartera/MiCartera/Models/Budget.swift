import Foundation
import SwiftData

@Model
final class Budget {
    var id: UUID = UUID()
    var category: Category?
    var amountLimit: Double = 0.0
    /// Stored as 1...12 representing calendar month.
    var month: Int = 1
    var year: Int = 2026
    /// Percentage threshold (0.0...1.0) at which an alert badge is displayed.
    var alertThreshold: Double = 0.8
    var isRecurringMonthly: Bool = true
    var createdAt: Date = Date()

    init(
        id: UUID = UUID(),
        category: Category?,
        amountLimit: Double,
        month: Int,
        year: Int,
        alertThreshold: Double = 0.8,
        isRecurringMonthly: Bool = true,
        createdAt: Date = Date()
    ) {
        self.id = id
        self.category = category
        self.amountLimit = max(0, amountLimit)
        self.month = month
        self.year = year
        self.alertThreshold = min(max(alertThreshold, 0.5), 1.0)
        self.isRecurringMonthly = isRecurringMonthly
        self.createdAt = createdAt
    }

    func matches(month: Int, year: Int) -> Bool {
        if self.month == month && self.year == year {
            return true
        }
        if isRecurringMonthly {
            return (self.year < year) || (self.year == year && self.month <= month)
        }
        return false
    }
}
