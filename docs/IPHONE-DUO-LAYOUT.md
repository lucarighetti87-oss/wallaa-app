# iPhone Duo layout — build 149, physical QA outstanding

Based on the free 4.0.148 release. The submitted 148 has not been replaced in App Review.

## Toolchain and build

Luca completed the macOS update to 26.7.3 on December 9. Official App Store Xcode 27.2 (27B52) is installed; its license was accepted with explicit user authorization. iOS SDK 27.2 passes scripts/check-duo-sdk.mjs. Device Debug and simulator Debug builds succeeded; Release archive 149 is signed successfully at /private/tmp/Wallaa-149.xcarchive.

## Behavior

UIKit publishes the current scene's safe-area insets, physical navigation edge and usable vertical bar boundaries to the web bridge. iOS 27.1+ uses verticalBarEdge and observes its system traits. Custom HTML navigation follows the system edge, becoming a left/right rail or bottom dock as appropriate. The app fills the available scene and supports portrait and landscape. No device-name, user-agent or hardcoded screen-size detection is used. iPad distribution stays disabled.

Simulator verification exposed that statusBarFrame is only 2 points high for a vertical system status bar on Duo. UIView.LayoutRegion.bar(onEdge:extent:) provides the actual usable region instead. Both top and bottom insets are respected, so the first/last item avoids the clock and camera even when rotation moves the camera to the bottom. Payloads are deduplicated and event-driven; no GPS, polling or additional networking is introduced.

The Home uses two columns when actual content space allows it. Scrolling is separated from navigation. Existing SOS hold behavior is unchanged.

## Evidence and limits

- 88 Node tests passed for 149; 8 updated WebKit adaptive layout tests passed, including camera-above/camera-below, ordinary iPhone, left/right/bottom dock, transitions and a short keyboard viewport. The first full GitHub run passed 102/103: the first cold-start adaptive scenario reached its overall 20-second deadline while the map heading was already in the page snapshot. Its scenario budget is now 40 seconds with unchanged per-assertion waits; the 8 affected tests passed again locally (14.8 seconds total). Full CI rerun pending.
- The original app launched to onboarding in the iOS 27.2 standard iPhone simulator. No real account was created and location permission was declined.
- Native Duo runtime 24B91016s (identifier iOS-27-2-iPhone19-4) is required; ordinary runtime 24B8117 cannot create a Duo.
- Device Hub manual inspection used a separate temporary simulator bundle with the existing UI harness, real Home/Map/Messages/Settings components and local network responses. This bundle is not the Release archive and will not be distributed. Full screen, outer portrait/landscape, open landscape/portrait, partial fold, selected-screen continuity, keyboard presentation, and top/bottom camera clearance were inspected. Temporary diagnostic overlays/logs were removed from the final source and fixture.
- Simulator first boot reported a data-migration warning but booted and ran the app. No physical Duo was connected: Luca declined that step for this session. Physical screen, Bluetooth, SOS delivery and long-running battery behavior are not established by this visual check. No real SOS was sent.
- Deeper adaptation of scroll content to an active fold division, physical left/right Split View, camera-active inner-display occlusion, and a real-device check remain outstanding. This change does not claim complete support for every fold/camera configuration.

## Distribution

149 is prepared separately. Keep the 148 App Review submission unchanged until a validated replacement is selected. TestFlight/device validation is the next distribution step; the presence of a local archive does not mean Apple has received or processed it.

## Apple references

https://developer.apple.com/iphone-duo/prepare/
https://developer.apple.com/documentation/technologyoverviews/preparing-your-app-for-iphone-duo
https://developer.apple.com/documentation/uikit/uitraitcollection/verticalbaredge
