import SwiftUI

struct MonthSelectorView: View {
    @Binding var selectedMonth: Date
    @AppStorage("monthStartDay") private var monthStartDay = 1

    private var isCurrentMonth: Bool {
        let nowCycle = Date().cycleDate(startDay: monthStartDay)
        return Calendar.current.isDate(selectedMonth, equalTo: nowCycle, toGranularity: .month)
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
                if let range = selectedMonth.cycleRangeLabel(startDay: monthStartDay) {
                    Text(range)
                        .font(.caption2)
                        .foregroundStyle(.secondary)
                }
                if !isCurrentMonth {
                    Button("Volver a este mes") {
                        withAnimation(.snappy) {
                            selectedMonth = Date().cycleDate(startDay: monthStartDay)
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
