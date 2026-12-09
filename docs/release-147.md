# App 4.0.147 — registration privacy for first App Store submission

Ordinary signup no longer displays or sends birth date/country/place. It asks for adult confirmation and retains name/contact, password and legal acknowledgements. The shared validation is used both by the form and the onboarding action. Profile birth fields are optional; Sentinel identity verification remains opt-in and still checks adult age, while country/place are not required for applying.

Requires backend 4.0.90 before public distribution. Existing Bluetooth recovery from 146 and the per-permission setup guide remain. No billing or dispatch configuration was enabled.

Validation: 88 application tests pass. WebKit registration test completes signup without birth data, verifies the adult confirmation gate and checks the actual submitted form. Existing permission guide checks pass. The signed iPhone Release archive succeeds with Xcode 26.6 / SDK 26.5. Physical review video is still required by Apple's latest rejection; the user can film it using a second phone. No App Store submission has occurred yet.
