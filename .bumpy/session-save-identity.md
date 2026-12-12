---
"@open-wa/core": patch
---

🐛 Sessions save their login in the background again. After a WhatsApp Web update every save failed with a `session_checkpoint_save_failed` warning about every ten seconds, so a restart could ask for a new QR scan or resume from an older login. A failed save now also names the part that failed in that warning, without including any session data.
