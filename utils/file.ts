import { mkdir, writeFile } from "fs/promises";
import { join } from "path";

export async function saveHTMLToFile(html: string, filename: string) {
  await mkdir(".temp", { recursive: true });
  const now = new Date();
  const dateStr = now.toISOString().replace(/[:.]/g, "-").split("T")[0];
  const timeStr = now
    .toISOString()
    .replace(/[:.]/g, "-")
    ?.split("T")[1]
    ?.split(".")[0];
  const ms = now.getMilliseconds().toString().padStart(3, "0");
  const fullFilename = join(".temp", `${filename}_${dateStr}_${timeStr}-${ms}.html`);
  await writeFile(fullFilename, html, "utf8");

  return fullFilename;
}