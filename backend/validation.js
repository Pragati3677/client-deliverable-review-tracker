
function validateSubmission({ projectTitle, githubUrl, summary }) {

    if (!projectTitle || !githubUrl || !summary) {
        return "All fields are required.";
    }

    if (typeof projectTitle !== "string" ||
        typeof githubUrl !== "string" ||
        typeof summary !== "string") {
        return "All fields must be valid text.";
    }

    if (!projectTitle.trim()) {
        return "Project title cannot be empty.";
    }

    if (!summary.trim()) {
        return "Project summary cannot be empty.";
    }

    if (projectTitle.trim().length > 100) {
        return "Project title must not exceed 100 characters.";
    }

    if (summary.trim().length > 1000) {
        return "Project summary must not exceed 1000 characters.";
    }

    try {
        const url = new URL(githubUrl.trim());

        if (
            url.protocol !== "https:" ||
            url.hostname.toLowerCase() !== "github.com" ||
            !/^\/[^/]+\/[^/]+\/?$/.test(url.pathname)
        ) {
            return "Please enter a valid GitHub repository URL.";
        }

        if (url.search || url.hash || url.port || url.username || url.password) {
            return "Please enter a clean GitHub repository URL.";
        }

    } catch {
        return "Please enter a valid GitHub repository URL.";
    }

    return null;
}

module.exports = { validateSubmission };
