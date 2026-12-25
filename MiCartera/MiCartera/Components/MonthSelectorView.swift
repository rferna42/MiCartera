import SwiftUI

struct MonthSelectorView: View {
    @Binding var selectedMonth: Date

    private var isCurrentMonth: Bool {
        selectedMonth.isSameMonth(as: Date())
    }

    var body: some View {
        HStack {
            Button {
                withAnimation(.snappy) {
                    selectedMonth = selectedMonth.addingMonths(-1)
                }
            } label: {
                Image(systemName: "chevron.left")
                    .font(.subheadline.weight(.semibold))
                    .frame(width: 34, height: 34)
                    .background(Color(.secondarySystemGroupedBackground), in: Circle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Mes anterior")

            Spacer()

            VStack(spacing: 2) {
                Text(selectedMonth.spanishMonthYear)
                    .font(.headline)
                    .contentTransition(.numericText())
                if !isCurrentMonth {
                    Button("Volver a este mes") {
                        withAnimation(.snappy) {
                            selectedMonth = Date().startOfMonth
                        }
                    }
                    .font(.caption2.weight(.medium))
                    .foregroundStyle(Color.accentColor)
                }
            }

            Spacer()

            Button {
                withAnimation(.snappy) {
                    selectedMonth = selectedMonth.addingMonths(1)
                }
            } label: {
                Image(systemName: "chevron.right")
                    .font(.subheadline.weight(.semibold))
                    .frame(width: 34, height: 34)
                    .background(Color(.secondarySystemGroupedBackground), in: Circle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Mes siguiente")
        }
    }
}
