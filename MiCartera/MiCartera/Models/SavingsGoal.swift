import Foundation
import SwiftData
import SwiftUI

@Model
final class SavingsGoal {
    var id: UUID = UUID()
    var name: String = ""
    var targetAmount: Double = 0.0
    var currentAmount: Double = 0.0
    var deadline: Date?
    var icon: String = "star.fill"
    var colorHex: String = "#00B894"
    var note: String = ""
    var createdAt: Date = Date()

    @Relationship(deleteRule: .cascade, inverse: \GoalContribution.goal)
    var contributions: [GoalContribution] = []

    var color: Color {
        Color(hex: colorHex)
    }

    var progress: Double {
        guard targetAmount > 0 else { return 0 }
        return min(max(currentAmount / targetAmount, 0), 1)
    }

    var remainingAmount: Double {
        max(targetAmount - currentAmount, 0)
    }

    var isCompleted: Bool {
        targetAmount > 0 && currentAmount >= targetAmount
    }

    init(
        id: UUID = UUID(),
        name: String,
        targetAmount: Double,
        currentAmount: Double = 0.0,
        deadline: Date? = nil,
        icon: String = "star.fill",
        colorHex: String = "#00B894",
        note: String = "",
        createdAt: Date = Date()
    ) {
        self.id = id
        self.name = name
        self.targetAmount = max(0, targetAmount)
        self.currentAmount = max(0, currentAmount)
        self.deadline = deadline
        self.icon = icon
        self.colorHex = colorHex
        self.note = note
        self.createdAt = createdAt
    }
}

@Model
final class GoalContribution {
    var id: UUID = UUID()
    /// Positive for deposit, negative for withdrawal.
    var amount: Double = 0.0
    var date: Date = Date()
    var note: String = ""
    var goal: SavingsGoal?

    init(
        id: UUID = UUID(),
        amount: Double,
        date: Date = Date(),
        note: String = "",
        goal: SavingsGoal? = nil
    ) {
        self.id = id
        self.amount = amount
        self.date = date
        self.note = note
        self.goal = goal
    }
}
