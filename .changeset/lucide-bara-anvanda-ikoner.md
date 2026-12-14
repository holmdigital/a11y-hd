---
"@holmdigital/components": patch
---

`Checkbox`, `HelpText`, `Select` och `Toast` drar inte längre med sig alla lucide-ikoner till besökaren. De hämtade ikonerna med `import('lucide-react').then((m) => m.Check)`, och då kan bundlaren inte se vilka exporter som används. Nu plockas ikonerna ut direkt i parametern, så att Vite, webpack och Next kan rensa bort sådant som inte används.

`lucide-react` är fortfarande valfritt. Utan paketet visas samma texttecken som förut, och ikonerna ser likadana ut.
