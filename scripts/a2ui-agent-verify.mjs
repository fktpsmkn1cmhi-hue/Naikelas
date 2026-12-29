import { execFileSync } from "node:child_process";
import { validatePayload } from "@a2ui/agent";
import { MessageProcessor } from "@a2ui/web_core";
import { basicCatalog } from "@a2ui/web_core/catalogs/basic/v1";

const phpCode = `
require 'vendor/autoload.php';
$app = require 'bootstrap/app.php';
$app->make(Illuminate\\Contracts\\Console\\Kernel::class)->bootstrap();
$svc = $app->make(App\\Services\\A2uiAgentService::class);
$r1 = $svc->generateUi('Buatkan kartu persetujuan roadmap belajar 5 level', 'naikelas_ai_surface', true);
$r2 = $svc->generateUi('Buatkan formulir target karier dan waktu belajar', 'naikelas_goal_form', true);
$r3 = $svc->handleAction('naikelas_ai_surface', 'approve_plan', ['target' => 'Frontend Developer']);
echo json_encode([
  'roadmap_card' => $r1['messages'],
  'goal_form' => $r2['messages'],
  'approve_action' => $r3['messages'],
]);
`;

const raw = execFileSync("php", ["-r", phpCode], { encoding: "utf8" });
const payloads = JSON.parse(raw);

let hasFailure = false;
const processor = new MessageProcessor([basicCatalog]);

for (const [name, messages] of Object.entries(payloads)) {
    try {
        validatePayload([basicCatalog], messages);
        const errors = processor.processMessagesWithErrors(messages);
        if (errors.length > 0) {
            hasFailure = true;
            console.error(`[FAIL] ${name}: MessageProcessor errors:`, errors);
        } else {
            console.log(`[OK] ${name}: ${messages.length} pesan valid (A2UI v1.0)`);
        }
    } catch (err) {
        hasFailure = true;
        console.error(`[FAIL] ${name}: @a2ui/agent validatePayload error:`, err?.message || err);
    }
}

if (hasFailure) {
    process.exit(1);
}
