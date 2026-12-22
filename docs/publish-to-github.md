# Publish this project to the existing GitHub repository

The prepared ZIP intentionally does not contain a `.git` directory. Use a fresh clone of the existing repository so its current GitHub history and remote are preserved.

Repository: <https://github.com/aaditya-loops/Ai-study-assistant>

1. Clone the existing repository:

   ```bash
   git clone https://github.com/aaditya-loops/Ai-study-assistant.git
   cd Ai-study-assistant
   ```

2. Extract `StudySpark-GitHub-Ready.zip` outside this cloned folder. Copy the extracted project files and folders into the cloned `Ai-study-assistant` folder. Merge/overwrite matching project files, and do not copy any `.git` directory.

   macOS / Linux example, assuming the extracted folder is beside the clone:

   ```bash
   cp -a ../StudySpark-GitHub-Ready/. .
   ```

3. Review the changes before publishing:

   ```bash
   git status
   git diff --stat
   ```

4. Commit and push to the existing `main` branch:

   ```bash
   git add -A
   git commit -m "Add StudySpark full-stack source code and documentation"
   git push origin main
   ```

Do not use `git push --force`. If Git reports a conflict or a non-fast-forward rejection, stop and review the branch state before proceeding.
