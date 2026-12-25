import Charts
import SwiftUI

struct CategorySpendingSlice: Identifiable {
    let id: UUID
    let name: String
    let icon: String
    let color: Color
    let total: Double
    let percentage: Double
}

struct MonthlyComparisonPoint: Identifiable {
    let id = UUID()
    let monthDate: Date
    let monthLabel: String
    let kind: String
    let amount: Double
}

struct CategoryDonutChartCard: View {
    let slices: [CategorySpendingSlice]
    let totalExpenses: Double
    let currencyCode: String

    @State private var selectedSliceID: UUID? = nil

    private var selectedSlice: CategorySpendingSlice? {
        guard let id = selectedSliceID else { return nil }
        return slices.first(where: { $0.id == id })
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack {
                Text("Gastos por categoría")
                    .font(.headline)
                Spacer()
                if selectedSlice != nil {
                    Button("Ver total") {
                        withAnimation(.snappy) { selectedSliceID = nil }
                    }
                    .font(.caption.weight(.medium))
                }
            }

            if slices.isEmpty {
                Text("Aún no hay gastos registrados en este mes.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .frame(maxWidth: .infinity, minHeight: 120)
            } else {
                ZStack {
                    Chart(slices) { slice in
                        SectorMark(
                            angle: .value("Importe", slice.total),
                            innerRadius: .ratio(0.64),
                            angularInset: 1.8
                        )
                        .cornerRadius(6)
                        .foregroundStyle(slice.color)
                        .opacity(selectedSliceID == nil || selectedSliceID == slice.id ? 1.0 : 0.35)
                    }
                    .frame(height: 210)

                    VStack(spacing: 3) {
                        if let selected = selectedSlice {
                            Image(systemName: selected.icon)
                                .font(.subheadline)
                                .foregroundStyle(selected.color)
                            Text(selected.name)
                                .font(.caption.weight(.medium))
                                .foregroundStyle(.secondary)
                                .lineLimit(1)
                            Text(CurrencyFormatter.formatCompact(selected.total, currencyCode: currencyCode))
                                .font(.title3.bold())
                                .monospacedDigit()
                            Text("\(Int(selected.percentage * 100))%")
                                .font(.caption2.weight(.semibold))
                                .foregroundStyle(selected.color)
                        } else {
                            Text("Total gastos")
                                .font(.caption)
                                .foregroundStyle(.secondary)
                            Text(CurrencyFormatter.formatCompact(totalExpenses, currencyCode: currencyCode))
                                .font(.title3.bold())
                                .monospacedDigit()
                        }
                    }
                    .frame(maxWidth: 115)
                }

                VStack(spacing: 8) {
                    ForEach(slices.prefix(6)) { slice in
                        let isSelected = selectedSliceID == slice.id
                        Button {
                            withAnimation(.snappy) {
                                selectedSliceID = isSelected ? nil : slice.id
                            }
                        } label: {
                            HStack(spacing: 10) {
                                Circle()
                                    .fill(slice.color)
                                    .frame(width: 10, height: 10)
                                Text(slice.name)
                                    .font(.subheadline)
                                    .foregroundStyle(.primary)
                                    .lineLimit(1)
                                Spacer()
                                Text("\(Int((slice.percentage * 100).rounded()))%")
                                    .font(.caption.weight(.medium))
                                    .monospacedDigit()
                                    .foregroundStyle(.secondary)
                                    .frame(width: 38, alignment: .trailing)
                                Text(CurrencyFormatter.format(slice.total, currencyCode: currencyCode))
                                    .font(.subheadline.weight(.semibold))
                                    .monospacedDigit()
                                    .foregroundStyle(.primary)
                            }
                            .padding(.vertical, 4)
                            .padding(.horizontal, 6)
                            .background(
                                isSelected ? slice.color.opacity(0.10) : Color.clear,
                                in: RoundedRectangle(cornerRadius: 8, style: .continuous)
                            )
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
        }
        .padding(18)
        .background(Color(.secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 20, style: .continuous))
    }
}

struct MonthlyTrendBarChartCard: View {
    let points: [MonthlyComparisonPoint]
    let currencyCode: String

    private var hasData: Bool {
        points.contains { $0.amount > 0 }
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack {
                Text("Ingresos vs Gastos (6 meses)")
                    .font(.headline)
                Spacer()
            }

            if !hasData {
                Text("Registra movimientos para ver tu evolución mensual.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .frame(maxWidth: .infinity, minHeight: 140)
            } else {
                Chart(points) { point in
                    BarMark(
                        x: .value("Mes", point.monthLabel),
                        y: .value("Importe", point.amount)
                    )
                    .foregroundStyle(by: .value("Tipo", point.kind))
                    .position(by: .value("Tipo", point.kind))
                    .cornerRadius(4)
                }
                .chartForegroundStyleScale([
                    "Ingresos": Color.appIncome,
                    "Gastos": Color.appExpense
                ])
                .chartLegend(position: .top, alignment: .leading)
                .chartYAxis {
                    AxisMarks(position: .leading) { value in
                        AxisGridLine(stroke: StrokeStyle(lineWidth: 0.5, dash: [4]))
                            .foregroundStyle(Color(.separator))
                        AxisValueLabel {
                            if let doubleValue = value.as(Double.self) {
                                Text(CurrencyFormatter.formatCompact(doubleValue, currencyCode: currencyCode))
                                    .font(.caption2)
                            }
                        }
                    }
                }
                .frame(height: 195)
            }
        }
        .padding(18)
        .background(Color(.secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 20, style: .continuous))
    }
}
