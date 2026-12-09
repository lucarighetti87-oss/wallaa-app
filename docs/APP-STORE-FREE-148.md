# Wallaa 4.0.148 — free first release

Apple rejected 147 on December 7 because it still advertised Wallaa Pro without submitted IAP products. Disabling server billing had left a visible subscription setup message and locked Pro promotions.

148 removes subscription merchandising, purchase initialization, subscription-specific deletion copy, and the native StoreKit plugin from the submitted application. The historical purchase components and tests remain in source for a future separately reviewed paid release; the production app no longer imports them. An immutable false client purchase flag also blocks calls through the unused purchase service.

Account entitlements are preserved. Basic users are not offered unavailable advanced settings or an upgrade. Existing enabled accounts retain their functions without subscription badges. Guardian Pro remains a contact role, explained as such in Help; it is not an in-app purchase.

Validation on December 9: 88 Node tests passed. Initial WebKit run: 94 passed, one old Help expectation failed because the intentionally removed subscription wording was expected. After updating that expectation, all 7 affected Help/free-release tests passed. Production web build, native synchronization and signed iPhone release archive passed. Server 4.0.90 still reports applePurchasesEnabled=false. No real SOS sent. No new physical-device session performed for this UI/commerce removal.

Release is pending upload and review submission; this document does not establish approval or public availability.
