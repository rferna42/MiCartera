import SwiftUI

struct TransactionRowView: View {
    let transaction: Transaction
    @AppStorage("selectedCurrencyCode") private var currencyCode = CurrencyFormatter.defaultCurrencyCode

    var body: some View {
        HStack(spacing: 12) {
            CategoryBadge(
                icon: transaction.category?.icon ?? transaction.type.systemImage,
                color: transaction.category?.color ?? (transaction.type == .income ? .appIncome : .appExpense),
                size: 42
            )

            VStack(alignment: .leading, spacing: 3) {
                Text(transaction.title)
                    .font(.body.weight(.medium))
                    .lineLimit(1)

                HStack(spacing: 6) {
                    Text(transaction.category?.name ?? "Sin categoría")
                        .font(.caption)
                        .foregroundStyle(.secondary)

                    if transaction.recurringRuleID != nil {
                        Image(systemName: "repeat")
                            .font(.caption2)
                            .foregroundStyle(.secondary)
                    }
                }
            }

            Spacer()

            VStack(alignment: .trailing, spacing: 3) {
                Text(CurrencyFormatter.format(transaction.signedAmount, currencyCode: currencyCode, showSign: true))
                    .font(.body.weight(.semibold))
                    .monospacedDigit()
                    .foregroundStyle(transaction.type == .income ? Color.appIncome : Color.primary)

                Text(transaction.date.formatted(date: .omitted, time: .shortened))
                    .font(.caption2)
                    .foregroundStyle(.tertiary)
            }
        }
        .padding(.vertical, 3)
        .contentShape(Rectangle())
    }
}
