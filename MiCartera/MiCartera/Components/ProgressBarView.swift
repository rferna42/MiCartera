import SwiftUI

struct ProgressBarView: View {
    let progress: Double
    let color: Color
    var height: CGFloat = 8
    var backgroundColor: Color = Color(.systemGray5)

    private var clampedProgress: Double {
        min(max(progress, 0), 1)
    }

    var body: some View {
        GeometryReader { geometry in
            ZStack(alignment: .leading) {
                Capsule()
                    .fill(backgroundColor)
                Capsule()
                    .fill(color)
                    .frame(width: max(clampedProgress > 0 ? height : 0, geometry.size.width * clampedProgress))
                    .animation(.spring(response: 0.45, dampingFraction: 0.85), value: clampedProgress)
            }
        }
        .frame(height: height)
    }
}

struct CircularProgressRing: View {
    let progress: Double
    let color: Color
    var lineWidth: CGFloat = 10
    var size: CGFloat = 110

    private var clampedProgress: Double {
        min(max(progress, 0), 1)
    }

    var body: some View {
        ZStack {
            Circle()
                .stroke(color.opacity(0.16), lineWidth: lineWidth)
            Circle()
                .trim(from: 0, to: clampedProgress)
                .stroke(color, style: StrokeStyle(lineWidth: lineWidth, lineCap: .round))
                .rotationEffect(.degrees(-90))
                .animation(.spring(response: 0.55, dampingFraction: 0.82), value: clampedProgress)
        }
        .frame(width: size, height: size)
    }
}
