from pydantic import BaseModel, Field


class ProjectRequest(BaseModel):
    project_name: str = Field(..., min_length=1, max_length=120)
    project_description: str = Field(..., min_length=1, max_length=4000)
    tech_stack: str = Field(default="FastAPI + Streamlit + Python", max_length=300)
    github_link: str | None = Field(default=None, max_length=300)
    github_username: str | None = Field(default=None, max_length=100)
    repo_name: str | None = Field(default=None, max_length=100)
    push_to_github: bool = False


class ProjectResponse(BaseModel):
    final: str
    actions: list[str]
    project_path: str
    zip_path: str
    generated_files: list[str]
    github: str
    # The zip itself, so a browser can download it without a second request.
    zip_base64: str = ""


class PushProjectRequest(BaseModel):
    project_name: str = Field(..., min_length=1, max_length=120)
    # When given, the project is rebuilt from these before pushing, so the push does not
    # depend on files left on disk by an earlier request.
    project_description: str | None = Field(default=None, max_length=4000)
    tech_stack: str = Field(default="FastAPI + Streamlit + Python", max_length=300)
    # Ignored: the server works out the folder itself. Kept so older clients still validate.
    project_path: str | None = Field(default=None, max_length=1000)
    github_link: str = Field(..., min_length=1, max_length=300)
    github_token: str = Field(..., min_length=1, max_length=500)
    repo_name: str | None = Field(default=None, max_length=100)


class PushProjectResponse(BaseModel):
    github: str
