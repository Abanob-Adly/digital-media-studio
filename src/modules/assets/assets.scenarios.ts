/**
 * Runnable scenarios for the assets module (Adapter + Factory Method).
 * Run:  npx tsx src/modules/assets/assets.scenarios.ts
 */
import { mockAssets } from "../../core/mockData";
import { adapters } from "./adapter/adapter";
import type { ImportFile } from "./adapter/interfaces";
import { AssetCreationError, AudioAsset, creators, ImageAsset, TextAsset, VideoAsset } from "./factory/factory";
import { importAsset } from "./importAsset";

let failed = 0;
function check(label: string, passed: boolean) {
  console.log(`${passed ? "PASS" : "FAIL"}  ${label}`);
  if (!passed) failed += 1;
}

const MB = 1024 * 1024;
const png: ImportFile = { name: "logo.png", sizeBytes: 1.1 * MB, width: 500, height: 500, previewUrl: "blob:x" };
const mp3: ImportFile = { name: "beat.mp3", sizeBytes: 4 * MB, durationSec: 30 };
const mp4: ImportFile = { name: "intro.mp4", sizeBytes: 24 * MB, durationSec: 15, width: 1920, height: 1080 };
const txt: ImportFile = { name: "titles.txt", sizeBytes: 64, textContent: "Launch day is here. Welcome to the studio." };

console.log("\n--- Scenario 1: Adapter turns four different sources into one shape ---");
const [image, audio, video, text] = [
  adapters.image.toNormalized(png),
  adapters.audio.toNormalized(mp3),
  adapters.video.toNormalized(mp4),
  adapters.text.toNormalized(txt),
];
console.log("  ", image, audio, video, text);
check("image resolution comes from EXIF fields", image.metadata.resolution === "500x500");
check("audio length converted from ms to seconds", audio.durationSec === 30);
check("video fps parsed from '30/1' string", video.metadata.fps === "30fps");
check("text word count extracted", text.metadata.words === "8");

console.log("\n--- Scenario 2: Factory Method builds the right product per type ---");
check("image -> ImageAsset", creators.image.create(image) instanceof ImageAsset);
check("audio -> AudioAsset", creators.audio.create(audio) instanceof AudioAsset);
check("video -> VideoAsset", creators.video.create(video) instanceof VideoAsset);
check("text  -> TextAsset", creators.text.create(text) instanceof TextAsset);
let rejected = false;
try {
  creators.video.create({ ...video, metadata: { resolution: "0x0" } });
} catch (error) {
  rejected = error instanceof AssetCreationError;
}
check("video creator rejects unreadable resolution", rejected);

console.log("\n--- Scenario 3: Import workflow (check -> adapt -> create) ---");
const pool = [...mockAssets];
for (const file of [png, mp3, mp4, txt]) {
  const result = importAsset(file, pool);
  check(`imports ${file.name}`, "asset" in result);
  if ("asset" in result) pool.push(result.asset);
}
check("pool grew by 4", pool.length === mockAssets.length + 4);
const fails = (file: ImportFile) => "errors" in importAsset(file, pool);
check("rejects unsupported .avi", fails({ ...mp4, name: "clip.avi" }));
check("rejects duplicate name", fails(png));
check("rejects empty file", fails({ ...txt, name: "empty.txt", sizeBytes: 0 }));
check("rejects corrupted image (no dimensions)", fails({ ...png, name: "broken.png", width: 0, height: 0 }));
check("rejects whitespace-only text", fails({ ...txt, name: "blank.txt", textContent: "   " }));

console.log(failed === 0 ? "\nAll scenarios passed." : `\n${failed} check(s) failed.`);
if (failed > 0) throw new Error("Scenarios failed");
