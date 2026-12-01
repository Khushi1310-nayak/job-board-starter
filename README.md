# Job board starter

A small job board for an insiderOne work sample. It is made up: the jobs and
companies are not real.

## What is here

- `server.js`: the web server. `GET /api/jobs?q=` lists jobs, `GET /` serves the page.
- `lib/jobs.js`: reading and searching the jobs.
- `lib/saved.js`: reading and updating saved job IDs.
- `jobs.json`: the jobs.
- `saved.json`: created on the first save; stores saved job IDs.
- `public/`: the page and its script.
- `test/`: tests, using Node's built-in test runner.

## Saved jobs

Jobs can be saved from the list and removed from the Saved jobs section. The
server stores saved job IDs in `saved.json`, so they remain saved after a page
reload or server restart. The saved list uses the job details in `jobs.json`.

The API supports:

- `POST /api/saved` with `{ "jobId": "j1" }` to save a job.
- `GET /api/saved` to return saved job records.
- `DELETE /api/saved/:jobId` to remove a saved job.

Repeated saves keep one copy. Unknown job IDs return a clear 404 error, and a
missing or invalid `jobId` returns a 400 error.

## Run it and run the tests

You need Node 20 or newer. There are no packages to install.

```
npm start      # then open http://localhost:3000
npm test       # runs the built-in Node test runner, including saved jobs tests
```

## Implementation notes

I store job IDs instead of copying job objects into `saved.json`. This keeps
`jobs.json` as the single source for job details, while the server can return
complete job records for the saved list. Tests use temporary files so they do
not change a developer's saved jobs.

Next, I would add a small browser-level test for the save and remove buttons.

## Tool assistance

I specified the saved-job storage, API, page controls and reviewed the result. OpenAI Codex assisted
with the tests, and README update. I ran
`npm test` and all tests pass.
