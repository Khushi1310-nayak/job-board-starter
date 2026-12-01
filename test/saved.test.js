import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../server.js";

async function startApp(t, options) {
  const app = createApp(options);
  await new Promise((resolve) => app.listen(0, "127.0.0.1", resolve));
  let stopped = false;
  const stop = () => new Promise((resolve, reject) => {
    if (stopped) return resolve();
    app.close((err) => {
      stopped = true;
      if (err) reject(err);
      else resolve();
    });
  });
  t.after(stop);
  return { baseUrl: `http://127.0.0.1:${app.address().port}`, stop };
}

test("saved jobs can be added once, listed, removed and persist across server restarts", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "job-board-"));
  const savedPath = join(directory, "saved.json");
  t.after(() => rm(directory, { recursive: true, force: true }));

  const firstServer = await startApp(t, { savedPath });
  const { baseUrl } = firstServer;
  const firstSave = await fetch(`${baseUrl}/api/saved`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jobId: "j2" }),
  });
  assert.equal(firstSave.status, 200);
  assert.equal((await firstSave.json()).title, "Frontend Developer Intern");

  const duplicateSave = await fetch(`${baseUrl}/api/saved`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jobId: "j2" }),
  });
  assert.equal(duplicateSave.status, 200);
  assert.deepEqual((await (await fetch(`${baseUrl}/api/saved`)).json()).map((job) => job.id), ["j2"]);

  await firstServer.stop();
  const { baseUrl: restartedUrl } = await startApp(t, { savedPath });
  assert.deepEqual((await (await fetch(`${restartedUrl}/api/saved`)).json()).map((job) => job.id), ["j2"]);

  const removed = await fetch(`${restartedUrl}/api/saved/j2`, { method: "DELETE" });
  assert.equal(removed.status, 200);
  assert.deepEqual(await (await fetch(`${restartedUrl}/api/saved`)).json(), []);
});

test("saving an unknown job returns a clear 404 and invalid input returns 400", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "job-board-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const { baseUrl } = await startApp(t, { savedPath: join(directory, "saved.json") });

  const unknown = await fetch(`${baseUrl}/api/saved`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jobId: "missing" }),
  });
  assert.equal(unknown.status, 404);
  assert.match((await unknown.json()).error, /missing.*not found/i);

  const invalid = await fetch(`${baseUrl}/api/saved`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({}),
  });
  assert.equal(invalid.status, 400);
  assert.match((await invalid.json()).error, /jobId/);
});
