const list = document.getElementById("jobs");
const savedList = document.getElementById("saved-jobs");
const search = document.getElementById("search");
const status = document.getElementById("status");

async function request(path, options) {
  const res = await fetch(path, options);
  const body = await res.json();
  if (!res.ok) throw new Error(body.error || "The request failed");
  return body;
}

function jobText(job) {
  return `${job.title} at ${job.company}, ${job.location}. Rs ${job.stipend.toLocaleString("en-IN")} a month.`;
}

function showEmpty(target, message) {
  const li = document.createElement("li");
  li.className = "empty";
  li.textContent = message;
  target.append(li);
}

async function show(query = "") {
  try {
    const jobs = await request(`/api/jobs?q=${encodeURIComponent(query)}`);
    const saved = await request("/api/saved");
    const savedIds = new Set(saved.map((job) => job.id));
    list.replaceChildren();
    if (!jobs.length) showEmpty(list, "No jobs match your search.");
    for (const job of jobs) {
      const li = document.createElement("li");
      const copy = document.createElement("span");
      copy.className = "job-copy";
      copy.textContent = jobText(job);
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = savedIds.has(job.id) ? "Saved" : "Save";
      button.disabled = savedIds.has(job.id);
      button.setAttribute("aria-label", `${button.textContent} ${job.title}`);
      button.addEventListener("click", () => save(job.id));
      li.append(copy, button);
      list.append(li);
    }
    renderSaved(saved);
    status.textContent = "";
  } catch (err) {
    status.textContent = err.message;
  }
}

function renderSaved(jobs) {
  savedList.replaceChildren();
  if (!jobs.length) showEmpty(savedList, "You have not saved any jobs yet.");
  for (const job of jobs) {
    const li = document.createElement("li");
    const copy = document.createElement("span");
    copy.className = "job-copy";
    copy.textContent = jobText(job);
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Remove";
    button.setAttribute("aria-label", `Remove ${job.title} from saved jobs`);
    button.addEventListener("click", () => remove(job.id));
    li.append(copy, button);
    savedList.append(li);
  }
}

async function save(jobId) {
  try {
    await request("/api/saved", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jobId }),
    });
    await show(search.value);
  } catch (err) {
    status.textContent = err.message;
  }
}

async function remove(jobId) {
  try {
    await request(`/api/saved/${encodeURIComponent(jobId)}`, { method: "DELETE" });
    await show(search.value);
  } catch (err) {
    status.textContent = err.message;
  }
}

search.addEventListener("input", () => show(search.value));
show();
