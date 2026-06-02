# 🚀 [Project Name]

> **One-sentence elevator pitch:** A brief, catchy sentence explaining exactly what your project does and who it is for.

---

### 💡 The Problem
A quick 2-3 sentences explaining the pain point you are solving. Why does this matter?

### ✨ Our Solution
How your project solves the problem above. Highlight the unique value proposition or "wow" factor.

---

## 🚀 Challenges We Ran Into & Key Accomplishments
*   **Challenge:** Briefly explain a major technical roadblock you hit and how you overcame it (Judges love this!).
*   **Accomplishment:** What are you most proud of building in just 24-48 hours?

---

## 🏃‍♂️ How to Run Locally

### Prerequisites
e.g.:
- **Python 3.13**
- **[uv](https://github.com/astral-sh/uv)** – used for dependency management and virtual environment setup
- **Git**

#### Setup repository
1. Clone repository:
   ```bash
   git clone https://dev.azure.com/Astellas-DigitalX/EXT%20Hackathon/_git/Team-16
   cd Team-16
   ```

---

#### Virtual Environment and Dependency Installation

This project uses [UV](https://docs.astral.sh/uv/) to manage dependencies. Please make sure to choose and follow the appropriate installation method for you. All dependencies are managed by the pyproject.toml file and automatically sorted by the tool.

**Install `uv` project and dependency manager**

On macOS and Linux,

```
curl -LsSf https://astral.sh/uv/install.sh | sh
```

On Windows,

```
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```

Or refer to [uv documentation](https://github.com/astral-sh/uv)

##### Existing Project

**Install dependencies**

```
uv sync --all-groups --all-extras
```

**Enable virtual environment**
To make any development, make sure to ativate the venv, as all the dev tools are avialable there.

- `source ./.venv/bin/activate` on Ubuntu and,
- `./.venv/bin/activate` on windows

**How to install or remove packages**

- To add a dependency, use `uv add <dep_name>`.
- To remove a dependency `uv remove <dep_name>`.

For more advanced use cases, please refer to their [uv official documentation](https://github.com/astral-sh/uv).

---

## 👥 The Team
*   **[Your Name]** - Role (e.g., Frontend Engineer)
*   **[Teammate Name]** - Role (e.g., AI Engineer)
