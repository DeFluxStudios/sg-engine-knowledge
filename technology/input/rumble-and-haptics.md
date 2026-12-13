# Rumble and haptics

Table source: MDN browser compat data, read 30 Oct 2026 [checked] https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/GamepadHapticActuator.json and https://developer.mozilla.org/en-US/docs/Web/API/GamepadHapticActuator/effects

| | Chrome / Edge | Firefox | Safari macOS | Safari iOS |
|---|---|---|---|---|
| `vibrationActuator.playEffect("dual-rumble", ...)` | 68+ | no | 16.4+ | no |
| `effects` list and `"trigger-rumble"` (`leftTrigger`, `rightTrigger`) | 126+ (marked experimental) | no | no | no |
| Old `hapticActuators[i].pulse(value, ms)` | no | 55+ (Android 55+) | no | no |

- Firefox (resolved): no `playEffect`; only the old `pulse` method. Whether `pulse` drives a pad on each OS was not checked [unverified]. Mozilla bug 1658083 (number from the report, not reopened) tracks the newer method.
- Safari iOS: open WebKit bug https://bugs.webkit.org/show_bug.cgi?id=263022
- About 5 s per effect is the spec's suggested cap, not a rule. [checked, spec]
- DualSense voice-coil haptics are sent as audio over USB; no web API reaches them. WebHID gives motor rumble only.

## Safe calling pattern

1. If `gp.vibrationActuator.effects` exists, use only listed effect types.
2. Else if `playEffect` exists, try it and catch the rejection.
3. Else if `gp.hapticActuators[0].pulse` exists (Firefox), call it with the stronger strength.
4. Else do nothing. Rumble never breaks the game; skip it on hidden pages.
