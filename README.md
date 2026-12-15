# ProjectPilot AI: Autonomous Multi-Agent System

ProjectPilot AI (codename OmniAgent) is a full-stack AI project-building agent created by **Devendra Chaudhari**. It takes a project idea, generates a runnable starter application, packages the output as a zip file, and can push the generated project to GitHub.

The application includes a FastAPI backend, a Streamlit frontend, Docker support, Kubernetes manifests, and a GitHub Actions workflow for publishing container images to GitHub Container Registry.

## Live Demo

[https://main.d12chaw25652ip.amplifyapp.com](https://main.d12chaw25652ip.amplifyapp.com)

Hosted on AWS: the FastAPI backend runs on Lambda and the web page is served by Amplify Hosting.

## Features

- Generate runnable starter projects from a project name, description, and tech stack.
- Create project files, README content, setup instructions, and a downloadable zip artifact.
- Push generated projects to GitHub using a user-provided GitHub token.
- Streamlit web interface for project generation and GitHub upload.
- FastAPI backend with structured request and response models.
- LangGraph workflow for planning, project generation, GitHub handling, and final response assembly.
- Docker Compose setup for local containerized development.
- Kubernetes manifests for frontend and backend deployment.
- GitHub Actions workflow for publishing Docker images to GHCR.
- Static web page and AWS Lambda deployment for a low-cost live demo.

## Architecture

![ProjectPilot AI architecture](docs/architecture.png)

Autonomous project-building agent: a LangGraph workflow turns an idea into a runnable starter repo.

## Tech Stack

- Python 3.11
- FastAPI
- Streamlit
- LangGraph
- Pydantic
- PyGithub
- Docker
- Kubernetes
- GitHub Actions
- GitHub Container Registry

## Project Structure

```text
.
|-- .devcontainer/
|   `-- devcontainer.json
|-- .github/
|   `-- workflows/
|       `-- docker-images.yml
|-- backend/                        FastAPI service
|   |-- app/
|   |   |-- routes/                 API endpoints
|   |   |-- schemas/                Request and response models
|   |   |-- services/               LangGraph workflow and project builder
|   |   |-- tools/                  Project file and GitHub tools
|   |   `-- main.py
|   |-- .env.example
|   |-- Dockerfile
|   |-- Dockerfile.lambda           AWS Lambda container image
|   `-- requirements.txt
|-- frontend/                       Streamlit interface
|   |-- streamlit_app.py
|   |-- Dockerfile
|   `-- requirements.txt
|-- web/                            Static web page used by the AWS deployment
|   |-- index.html
|   |-- style.css
|   |-- app.js
|   `-- config.js
|-- deploy/
|   `-- aws/
|       |-- template.yaml           CloudFormation: Lambda, Function URL, Amplify
|       `-- deploy.sh               One-command deployment
|-- k8s/
|   |-- backend-deployment.yaml
|   |-- backend-service.yaml
|   |-- frontend-deployment.yaml
|   |-- frontend-service.yaml
|   |-- kustomization.yaml
|   |-- namespace.yaml
|   `-- README.md
|-- docker-compose.yml
|-- .dockerignore
|-- .gitignore
`-- README.md
```

## How It Works

```text
User input
  -> Streamlit frontend
  -> FastAPI backend
  -> LangGraph workflow
  -> Project generator
  -> Zip artifact
  -> Optional GitHub repository upload
```

The backend graph follows four main stages:

1. Plan the requested project.
2. Generate runnable starter project files.
3. Optionally push files to GitHub.
4. Return generated file paths, artifact paths, actions, and final status.

## Prerequisites

- Python 3.11+
- Docker Desktop
- Kubernetes enabled in Docker Desktop, if using Kubernetes locally
- Git
- GitHub account
- GitHub personal access token for GitHub push features

For GitHub repository upload, use a token with repository write permissions. For GitHub Container Registry publishing, use `write:packages`.

## Local Development

Run all commands from the repository root.

### Backend

```powershell
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Backend URL:

```text
http://localhost:8000
```

### Frontend

Open a second terminal:

```powershell
cd frontend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
$env:BACKEND_HOST="http://127.0.0.1:8000"
streamlit run streamlit_app.py --server.port 8501
```

Frontend URL:

```text
http://localhost:8501
```

## Environment Variables

The backend supports an optional fallback GitHub token for local/admin testing:

```text
GITHUB_TOKEN=your_optional_github_personal_access_token
```

Normal users can enter their GitHub token directly in the Streamlit UI. The token is used for the push request and is not saved by the app.

An optional free Gemini API key (Google AI Studio, no billing account needed) lets the LLM draft the project blueprint:

```text
GOOGLE_API_KEY=your_optional_gemini_api_key
```

## API Endpoints

### Health Check

```http
GET /
```

Returns a simple status message.

### Build Project

```http
POST /build-project
```

Example request:

```json
{
  "project_name": "Healthcare Chatbot",
  "project_description": "Build a chatbot for healthcare FAQs.",
  "tech_stack": "FastAPI + Streamlit + Python",
  "push_to_github": false
}
```

### Push Project to GitHub

```http
POST /push-project
```

Example request:

```json
{
  "project_name": "Healthcare Chatbot",
  "project_description": "Build a chatbot for healthcare FAQs.",
  "github_link": "https://github.com/username/repo-name",
  "github_token": "github_token_here",
  "repo_name": "healthcare-chatbot"
}
```

## Docker Compose

Run the full application with Docker Compose:

```powershell
docker compose up --build
```

Services:

- Backend: `http://localhost:8000`
- Frontend: `http://localhost:8501`

Stop the stack:

```powershell
docker compose down
```

## Kubernetes

Build images:

```powershell
docker build -f backend/Dockerfile -t ghcr.io/devachaudhari/omniagent-backend:latest .
docker build -f frontend/Dockerfile -t ghcr.io/devachaudhari/omniagent-frontend:devendra-branding .
```

Deploy:

```powershell
kubectl apply -k k8s
kubectl get pods -n omniagent
kubectl get svc -n omniagent
```

Access the frontend:

```text
http://localhost:30080
```

If Docker Desktop does not expose the NodePort directly, use port-forwarding:

```powershell
kubectl port-forward -n omniagent service/omniagent-frontend 30080:8501
```

Then open:

```text
http://localhost:30080
```

View logs:

```powershell
kubectl logs -n omniagent deployment/omniagent-backend
kubectl logs -n omniagent deployment/omniagent-frontend
```

Delete the deployment:

```powershell
kubectl delete -k k8s
```

## AWS Deployment

The backend and the static web page in `web/` can be deployed to AWS with one command. Nothing runs when the app is idle, so the cost stays close to zero.

| Part     | AWS service                                   |
|----------|-----------------------------------------------|
| API      | Lambda (container image) with a Function URL  |
| Web page | Amplify Hosting                               |
| Image    | Elastic Container Registry                    |
| Logs     | CloudWatch Logs                               |

Requirements: AWS CLI (configured), Docker, Python and Git Bash on Windows.

```bash
./deploy/aws/deploy.sh
```

The script builds `backend/Dockerfile.lambda`, creates or updates the CloudFormation stack in `deploy/aws/template.yaml`, uploads `web/` to Amplify and prints the site and API addresses.

On Lambda, generated projects are written to `/tmp` and returned in the API response as a zip, so nothing is stored between requests.

## Container Registry Deployment

The Kubernetes manifests use GitHub Container Registry image names:

```text
ghcr.io/devachaudhari/omniagent-backend:latest
ghcr.io/devachaudhari/omniagent-frontend:devendra-branding
```

The workflow at `.github/workflows/docker-images.yml` builds and publishes both images when changes are pushed to `main`.

To push manually:

```powershell
docker login ghcr.io -u DevaChaudhari
docker push ghcr.io/devachaudhari/omniagent-backend:latest
docker push ghcr.io/devachaudhari/omniagent-frontend:devendra-branding
```

If the GHCR packages are private, create an image pull secret in your cluster:

```powershell
kubectl create secret docker-registry ghcr-secret `
  --namespace omniagent `
  --docker-server=ghcr.io `
  --docker-username=DevaChaudhari `
  --docker-password=<github_token_with_read_packages>
```

## GitHub Workflow

The included GitHub Actions workflow:

- Checks out the repository.
- Sets up Docker Buildx.
- Logs in to GitHub Container Registry.
- Builds the backend image.
- Builds the frontend image.
- Pushes both images to GHCR.

After pushing to GitHub, open the repository's **Actions** tab and check `Build and Publish Docker Images`.

## Notes

- The frontend reads the backend URL from `BACKEND_HOST`.
- Docker Compose sets `BACKEND_HOST=http://backend:8000`.
- Kubernetes sets `BACKEND_HOST=http://omniagent-backend:8000`.
- Generated artifacts are stored under `backend/artifacts`.
- The optional Gemini integration (Google AI Studio free tier) is used only when `GOOGLE_API_KEY` is set; the project generator falls back to deterministic blueprint generation without it or when the request fails.

## Author

Created by **Devendra Chaudhari**.
