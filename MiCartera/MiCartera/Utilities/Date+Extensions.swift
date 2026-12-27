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

    static var configuredMonthStartDay: Int {
        let value = UserDefaults.standard.integer(forKey: "monthStartDay")
        return (1...28).contains(value) ? value : 1
    }

    func cycleDate(startDay: Int = Date.configuredMonthStartDay) -> Date {
        let calendar = Calendar.current
        let day = calendar.component(.day, from: self)
        let base = startOfMonth
        if startDay > 1 && day >= startDay {
            return calendar.date(byAdding: .month, value: 1, to: base) ?? base
        }
        return base
    }

    func cycleBounds(startDay: Int = Date.configuredMonthStartDay) -> (start: Date, end: Date) {
        let calendar = Calendar.current
        let base = startOfMonth
        if startDay <= 1 {
            return (base, endOfMonth)
        }
        let prevMonth = calendar.date(byAdding: .month, value: -1, to: base) ?? base
        var startComps = calendar.dateComponents([.year, .month], from: prevMonth)
        startComps.day = startDay
        startComps.hour = 0; startComps.minute = 0; startComps.second = 0
        let start = calendar.date(from: startComps) ?? prevMonth

        var endComps = calendar.dateComponents([.year, .month], from: base)
        endComps.day = max(startDay - 1, 1)
        endComps.hour = 23; endComps.minute = 59; endComps.second = 59
        let end = calendar.date(from: endComps) ?? endOfMonth
        return (start, end)
    }

    func cycleRangeLabel(startDay: Int = Date.configuredMonthStartDay) -> String? {
        guard startDay > 1 else { return nil }
        let bounds = cycleBounds(startDay: startDay)
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "es_ES")
        formatter.dateFormat = "d MMM"
        let s = formatter.string(from: bounds.start).replacingOccurrences(of: ".", with: "")
        let e = formatter.string(from: bounds.end).replacingOccurrences(of: ".", with: "")
        return "\(s) – \(e)"
    }

    func isSameMonth(as other: Date) -> Bool {
        let startDay = Date.configuredMonthStartDay
        let bounds = other.cycleBounds(startDay: startDay)
        return self >= bounds.start && self <= bounds.end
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
