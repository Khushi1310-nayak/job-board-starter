import { readFile, writeFile } from "node:fs/promises";

export async function loadSavedIds(path = new URL("../saved.json", import.meta.url)) {
  try {
    const raw = await readFile(path, "utf8");
    const ids = JSON.parse(raw);
    if (!Array.isArray(ids) || !ids.every((id) => typeof id === "string")) {
      throw new Error("Saved jobs file must contain an array of job ids");
    }
    return [...new Set(ids)];
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err;
  }
}

export async function saveJobId(id, path = new URL("../saved.json", import.meta.url)) {
  const ids = await loadSavedIds(path);
  if (!ids.includes(id)) ids.push(id);
  await writeFile(path, `${JSON.stringify(ids, null, 2)}\n`, "utf8");
  return ids;
}

export async function removeSavedJobId(id, path = new URL("../saved.json", import.meta.url)) {
  const ids = (await loadSavedIds(path)).filter((savedId) => savedId !== id);
  await writeFile(path, `${JSON.stringify(ids, null, 2)}\n`, "utf8");
  return ids;
}
