import Foundation

enum CurrencyFormatter {
    static let defaultCurrencyCode = "EUR"
    static let supportedCurrencies: [(code: String, name: String, symbol: String)] = [
        ("EUR", "Euro (€)", "€"),
        ("USD", "Dólar estadounidense ($)", "$"),
        ("GBP", "Libra esterlina (£)", "£"),
        ("MXN", "Peso mexicano (MX$)", "MX$"),
        ("ARS", "Peso argentino (ARS$)", "ARS$"),
        ("COP", "Peso colombiano (COP$)", "COP$"),
        ("CLP", "Peso chileno (CLP$)", "CLP$"),
        ("CHF", "Franco suizo (CHF)", "CHF")
    ]

    static func currentCode() -> String {
        UserDefaults.standard.string(forKey: "selectedCurrencyCode") ?? defaultCurrencyCode
    }

    static func format(_ amount: Double, currencyCode: String? = nil, showSign: Bool = false) -> String {
        let code = currencyCode ?? currentCode()
        let formatter = NumberFormatter()
        formatter.numberStyle = .currency
        formatter.currencyCode = code
        formatter.locale = Locale(identifier: "es_ES")
        formatter.maximumFractionDigits = 2
        formatter.minimumFractionDigits = 2

        let absoluteFormatted = formatter.string(from: NSNumber(value: abs(amount))) ?? String(format: "%.2f %@", abs(amount), code)

        if showSign {
            if amount > 0.0001 {
                return "+\(absoluteFormatted)"
            } else if amount < -0.0001 {
                return "-\(absoluteFormatted)"
            }
            return absoluteFormatted
        }
        return amount < -0.0001 ? "-\(absoluteFormatted)" : absoluteFormatted
    }

    static func formatCompact(_ amount: Double, currencyCode: String? = nil) -> String {
        let code = currencyCode ?? currentCode()
        let formatter = NumberFormatter()
        formatter.numberStyle = .currency
        formatter.currencyCode = code
        formatter.locale = Locale(identifier: "es_ES")
        formatter.maximumFractionDigits = abs(amount) >= 100 ? 0 : 2
        formatter.minimumFractionDigits = 0
        return formatter.string(from: NSNumber(value: amount)) ?? String(format: "%.0f", amount)
    }

    static func parseAmount(_ input: String) -> Double? {
        let trimmed = input
            .trimmingCharacters(in: .whitespacesAndNewlines)
            .replacingOccurrences(of: " ", with: "")
            .replacingOccurrences(of: "€", with: "")
            .replacingOccurrences(of: "$", with: "")

        guard !trimmed.isEmpty else { return nil }

        // Support both Spanish comma decimals ("12,50") and dot decimals ("12.50")
        let normalized: String
        if trimmed.contains(",") && trimmed.contains(".") {
            let lastComma = trimmed.lastIndex(of: ",")!
            let lastDot = trimmed.lastIndex(of: ".")!
            if lastComma > lastDot {
                normalized = trimmed
                    .replacingOccurrences(of: ".", with: "")
                    .replacingOccurrences(of: ",", with: ".")
            } else {
                normalized = trimmed.replacingOccurrences(of: ",", with: "")
            }
        } else if trimmed.contains(",") {
            normalized = trimmed.replacingOccurrences(of: ",", with: ".")
        } else {
            normalized = trimmed
        }

        guard let value = Double(normalized), value.isFinite else { return nil }
        return value
    }

    static func symbol(for code: String? = nil) -> String {
        let target = code ?? currentCode()
        return supportedCurrencies.first(where: { $0.code == target })?.symbol ?? target
    }
}
