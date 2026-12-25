import Foundation
import LocalAuthentication
import SwiftUI

@MainActor
final class AppLockManager: ObservableObject {
    @Published var isUnlocked: Bool = true
    @Published var lastError: String?

    var isLockEnabled: Bool {
        UserDefaults.standard.bool(forKey: "biometricLockEnabled")
    }

    func lockIfEnabled() {
        if isLockEnabled {
            isUnlocked = false
        }
    }

    func authenticate() {
        guard isLockEnabled else {
            isUnlocked = true
            return
        }

        let context = LAContext()
        var error: NSError?
        lastError = nil

        let reason = "Desbloquea MiCartera para ver tus finanzas personales."

        if context.canEvaluatePolicy(.deviceOwnerAuthentication, error: &error) {
            context.evaluatePolicy(.deviceOwnerAuthentication, localizedReason: reason) { [weak self] success, authError in
                Task { @MainActor in
                    if success {
                        self?.isUnlocked = true
                        self?.lastError = nil
                    } else {
                        self?.isUnlocked = false
                        self?.lastError = authError?.localizedDescription ?? "No se pudo verificar tu identidad."
                    }
                }
            }
        } else {
            // Fallback gracefully if simulator/device has no passcode configured.
            isUnlocked = true
        }
    }
}
