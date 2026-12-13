# WebHID for PlayStation controllers

WebHID lets a page talk to a USB or Bluetooth device with raw HID reports (the small fixed-size packets a controller sends and receives). It is the only browser way to reach the light bar, player lights, adaptive triggers, touchpad, motion sensor, battery and Sony-specific rumble.

## Where it works

Desktop Chrome, Edge and Opera only; not Firefox, Safari or mobile. [unverified table, matches common knowledge] https://wicg.github.io/webhid/

## Permission [checked, MDN unless marked]

- `navigator.hid.requestDevice({filters})` needs HTTPS and a click or key press; a blocked page gets `SecurityError`. https://developer.mozilla.org/en-US/docs/Web/API/HID/requestDevice
- Filters: vendorId 0x054C with product ids 0x0CE6, 0x0DF2, 0x05C4, 0x09CC.
- Canceling may give an empty array or an error [unverified]; handle both.
- `getDevices()` returns already granted devices with no prompt [unverified across browser restarts].
- Cross-site iframe needs `allow="hid"` [unverified].
- So the web game needs a "Connect controller" button, and WebHID is an optional layer on top of the Gamepad API.

## Report facts [checked; read from the Linux driver as facts only, no code copied]

Source (GPL, facts only): https://codebrowser.dev/linux/linux/drivers/hid/hid-playstation.c.html . Examples: https://developer.chrome.com/docs/capabilities/web-apis/hid-examples

| Controller | Input report | Output report |
|---|---|---|
| DualSense USB | 0x01, 64 bytes | 0x02, 63 bytes |
| DualSense Bluetooth | 0x31, 78 bytes | 0x31, 78 bytes |
| DualShock 4 USB | 0x01, 64 bytes | 0x05, 32 bytes |
| DualShock 4 Bluetooth | 0x11, 78 bytes (a short 0x01 of 10 bytes first) | 0x11, 78 bytes |

- DualSense feature reports: calibration 0x05 (41 bytes), pairing 0x09 (20), firmware 0x20 (64).
- DualSense output common block is 47 bytes. Bluetooth output layout: report id 0x31, a sequence byte, a tag byte that must be 0x10, the common block, 24 reserved bytes, then a 4-byte CRC, 78 bytes in all. [checked, driver struct, lines 88 and 292-300 when read]
- DualShock 4 feature reports: calibration 0x02 USB (37 bytes), 0x05 Bluetooth (41); firmware 0xA3 (49); pairing 0x12 (16). Output flags: 0x01 motor, 0x02 light, 0x04 blink.

## Bluetooth checksum (resolved 30 Oct)

- Seed byte: 0xA1 input, 0xA2 output, 0xA3 feature. [checked, driver lines 77-79]
- Method: standard CRC-32 (the zlib and PNG one, reflected polynomial 0xEDB88320). Start at 0xFFFFFFFF, feed the one seed byte, then the data bytes, then invert all bits. [checked, driver `ps_check_crc32`, lines 734-742]
- The CRC is the last 4 bytes, little-endian, and covers everything before it starting with the report id. [checked for feature reports, `ps_get_report` lines 810-817; for output the same field position by struct; the output call itself was in a part of the page not read, so confirm with a captured report]
- Trap: WebHID `sendReport(reportId, data)` takes the id separately, but the CRC must still include it: CRC over `[0xA2, 0x31, data without CRC]`, then append the 4 bytes.

## Test items, not facts

- Adaptive-trigger byte offsets inside the DualSense common block.
- Whether reading feature 0x05 switches a Bluetooth DualSense to the full 0x31 input report.
- Captured real reports to prove the CRC.
