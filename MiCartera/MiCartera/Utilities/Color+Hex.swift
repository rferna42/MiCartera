import SwiftUI

extension Color {
    init(hex: String) {
        let cleaned = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: cleaned).scanHexInt64(&int)

        let a, r, g, b: UInt64
        switch cleaned.count {
        case 3:
            (a, r, g, b) = (255, (int >> 8) * 17, (int >> 4 & 0xF) * 17, (int & 0xF) * 17)
        case 6:
            (a, r, g, b) = (255, int >> 16, int >> 8 & 0xFF, int & 0xFF)
        case 8:
            (a, r, g, b) = (int >> 24, int >> 16 & 0xFF, int >> 8 & 0xFF, int & 0xFF)
        default:
            (a, r, g, b) = (255, 10, 132, 255)
        }

        self.init(
            .sRGB,
            red: Double(r) / 255.0,
            green: Double(g) / 255.0,
            blue: Double(b) / 255.0,
            opacity: Double(a) / 255.0
        )
    }

    static let financePalette: [String] = [
        "#0A84FF", "#30B0C7", "#00B894", "#34C759",
        "#FF9F0A", "#FF6B6B", "#FF3B30", "#AF52DE",
        "#5E5CE6", "#FF2D55", "#A2845E", "#636E72"
    ]

    static let appIncome = Color(hex: "#00A878")
    static let appExpense = Color(hex: "#E5484D")
    static let appWarning = Color(hex: "#F59E0B")
}
