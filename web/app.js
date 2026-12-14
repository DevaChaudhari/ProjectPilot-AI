// Calls the FastAPI backend. API_URL comes from config.js (written at deploy time).
const API_URL = (window.API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

const $ = (id) => document.getElementById(id);

// The latest build, kept so the Push tab and the download buttons can use it.
let generated = null;

async function post(path, payload) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Could not reach the server. Check your connection and try again.");
  }

  let body = null;
  try {
    body = await response.json();
  } catch {
    // Non-JSON error page; fall through to the generic message.
  }
  if (!response.ok) {
    const detail = body && typeof body.detail === "string" ? body.detail : `Request failed (${response.status})`;
    throw new Error(detail);
  }
  return body;
}

function showMessage(element, kind, text) {
  element.className = `message ${kind}`;
  element.textContent = text;
  element.hidden = false;
}

function fillList(list, items) {
  list.replaceChildren(...items.map((item) => Object.assign(document.createElement("li"), { textContent: item })));
}

function download(filename, blob) {
  const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: filename });
  link.click();
  URL.revokeObjectURL(link.href);
}

function slugify(name) {
  return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "ai-project";
}

// Tabs
const tabs = [
  { tab: $("tab-build"), panel: $("panel-build") },
  { tab: $("tab-push"), panel: $("panel-push") },
];
for (const { tab } of tabs) {
  tab.addEventListener("click", () => {
    for (const other of tabs) {
      const selected = other.tab === tab;
      other.tab.setAttribute("aria-selected", String(selected));
      other.panel.hidden = !selected;
    }
  });
}

// Build
$("build-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const request = {
    project_name: $("project-name").value.trim(),
    project_description: $("project-description").value.trim(),
    tech_stack: $("tech-stack").value.trim(),
    push_to_github: false,
  };
  if (!request.project_name || !request.project_description) return;

  const button = $("build-button");
  button.disabled = true;
  showMessage($("build-message"), "info", "Generating files, README, and zip package…");

  try {
    const result = await post("/build-project", request);
    generated = { ...request, result };

    $("result-text").textContent = result.final || "No result";
    fillList($("actions"), result.actions || []);
    fillList($("files"), result.generated_files || []);
    $("download-zip").hidden = !result.zip_base64;
    $("build-result").hidden = false;

    showMessage($("build-message"), "success", "Project generated. Open the Push tab when you are ready to upload it.");
    showMessage($("push-ready"), "success", `Ready to push: ${request.project_name}`);
  } catch (error) {
    showMessage($("build-message"), "error", `Project generation failed: ${error.message}`);
  } finally {
    button.disabled = false;
  }
});

$("download-zip").addEventListener("click", () => {
  const bytes = Uint8Array.from(atob(generated.result.zip_base64), (char) => char.charCodeAt(0));
  download(`${slugify(generated.project_name)}.zip`, new Blob([bytes], { type: "application/zip" }));
});

$("download-response").addEventListener("click", () => {
  download("agent-response.txt", new Blob([generated.result.final || "No result"], { type: "text/plain" }));
});

// Push
$("push-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const message = $("push-message");
  if (!generated) {
    showMessage(message, "error", "Generate a project first, then push it to GitHub.");
    return;
  }

  const button = $("push-button");
  button.disabled = true;
  showMessage(message, "info", "Creating or updating the GitHub repo… this can take up to a minute.");

  try {
    const { github } = await post("/push-project", {
      project_name: generated.project_name,
      project_description: generated.project_description,
      tech_stack: generated.tech_stack,
      github_link: $("github-link").value.trim(),
      github_token: $("github-token").value.trim(),
      repo_name: $("repo-name").value.trim() || null,
    });
    showMessage(message, github.startsWith("GitHub Error:") ? "error" : "success", github);
  } catch (error) {
    showMessage(message, "error", `GitHub push failed: ${error.message}`);
  } finally {
    button.disabled = false;
  }
});
