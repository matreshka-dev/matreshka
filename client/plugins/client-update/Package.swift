// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "MatreshkaCapacitorClientUpdate",
    platforms: [.iOS(.v16)],
    products: [
        .library(
            name: "MatreshkaCapacitorClientUpdate",
            targets: ["ClientUpdatePlugin"])
    ],
    dependencies: [
        .package(name: "capacitor-ios", path: "../../ios/App/CapApp-SPM/symlinks/capacitor-ios"),
        .package(name: "MatreshkaCapacitorNativeLog", path: "../native-log")
    ],
    targets: [
        .target(
            name: "ClientUpdatePlugin",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor-ios"),
                .product(name: "MatreshkaCapacitorNativeLog", package: "MatreshkaCapacitorNativeLog")
            ],
            path: "ios/Sources/ClientUpdatePlugin")
    ]
)
