import Foundation

extension Date {
    var startOfMonth: Date {
        let calendar = Calendar.current
        let components = calendar.dateComponents([.year, .month], from: self)
        return calendar.date(from: components) ?? self
    }

    var endOfMonth: Date {
        let calendar = Calendar.current
        guard let nextMonth = calendar.date(byAdding: .month, value: 1, to: startOfMonth) else {
            return self
        }
        return calendar.date(byAdding: .second, value: -1, to: nextMonth) ?? self
    }

    var monthNumber: Int {
        Calendar.current.component(.month, from: self)
    }

    var yearNumber: Int {
        Calendar.current.component(.year, from: self)
    }

    func addingMonths(_ value: Int) -> Date {
        Calendar.current.date(byAdding: .month, value: value, to: self) ?? self
    }

    func isSameMonth(as other: Date) -> Bool {
        let calendar = Calendar.current
        return calendar.component(.month, from: self) == calendar.component(.month, from: other)
            && calendar.component(.year, from: self) == calendar.component(.year, from: other)
    }

    var spanishMonthYear: String {
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "es_ES")
        formatter.dateFormat = "LLLL yyyy"
        return formatter.string(from: self).capitalized(with: Locale(identifier: "es_ES"))
    }

    var spanishShortMonth: String {
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "es_ES")
        formatter.dateFormat = "MMM"
        return formatter.string(from: self)
            .replacingOccurrences(of: ".", with: "")
            .capitalized(with: Locale(identifier: "es_ES"))
    }

    var spanishSectionDate: String {
        let calendar = Calendar.current
        if calendar.isDateInToday(self) {
            return "Hoy"
        }
        if calendar.isDateInYesterday(self) {
            return "Ayer"
        }
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "es_ES")
        formatter.dateFormat = "EEEE, d 'de' MMMM"
        return formatter.string(from: self).capitalized(with: Locale(identifier: "es_ES"))
    }

    var spanishMediumDate: String {
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "es_ES")
        formatter.dateStyle = .medium
        formatter.timeStyle = .none
        return formatter.string(from: self)
    }

    var daysFromToday: Int {
        let calendar = Calendar.current
        let start = calendar.startOfDay(for: Date())
        let end = calendar.startOfDay(for: self)
        return calendar.dateComponents([.day], from: start, to: end).day ?? 0
    }
}
