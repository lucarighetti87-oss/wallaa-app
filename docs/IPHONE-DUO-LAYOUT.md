# iPhone Duo layout — pending new SDK and physical QA

Based on the free 4.0.148 release; no replacement submitted to Apple.

The reported screenshots show iOS legacy-SDK compatibility letterboxing, a fixed portrait app, a bottom HTML dock and clipped Home content. Installed tools: macOS 26.5.2, Xcode 26.6 / iOS SDK 26.5. App Store Xcode 27.2 and Apple’s Xcode requirements require macOS 26.6+. Software Update offers 26.7.3 (minor update, restart required). No OS update has been installed.

Implementation:
- UIKit scene publishes safe-area insets, status-bar boundary and physical navigation edge to the web bridge. On SDK 27.1+ it follows UITraitCollection.verticalBarEdge and registers for trait changes; the new API is excluded by compiler condition under the current older toolchain.
- Custom HTML dock becomes a right/left rail according to the actual scene trait, with bottom navigation for contexts where UIKit specifies no vertical edge. No model-name, user-agent or screen-size detection.
- Native app shell fills its available viewport, content scrolls separately from navigation, fixed phone-width constraints are removed. A container query arranges Home in two columns when actual content space allows it. Existing SOS hold handling is unchanged.
- Portrait and landscape supported for iPhone, with the synchronization script preserving those orientations. iPad distribution stays disabled.
- No polling, location changes or additional network activity introduced for layout. Native payloads are deduplicated and changes are event-driven.

Checks: 88 Node tests passed; all 102 WebKit UI tests passed, including 7 new geometry/reachability checks for outer/inner displays, bottom/right/left dock, folding/rotation, ordinary phone, short keyboard viewport and all dock destinations. Home and map screenshots inspected. Native Debug build succeeds with the installed old SDK, proving baseline bridge compilation only, NOT full Duo compatibility. The iOS 27.1 trait branch cannot be compiled/tested with that SDK. Physical Duo testing is outstanding.

Required before distributing the Duo correction:
1. Update macOS to at least 26.6 and install official Xcode 27.1+.
2. Run node scripts/check-duo-sdk.mjs (deliberately fails with legacy SDK).
3. Build with the new SDK, verify the trait branch, inspect full display coverage, camera/status insets and fold reserved regions on simulator and actual Duo.
4. Test open/closed, portrait/landscape, left/right Split View, keyboard, Home SOS reachability without a real SOS, Map, Messages and account flows.
5. Assign a new build/version and upload only after those checks. Keep submitted 148 unchanged until a validated replacement is ready.

Apple references:
https://developer.apple.com/iphone-duo/prepare/
https://developer.apple.com/documentation/technologyoverviews/preparing-your-app-for-iphone-duo
https://developer.apple.com/documentation/uikit/uitraitcollection/verticalbaredge
https://developer.apple.com/xcode/system-requirements
