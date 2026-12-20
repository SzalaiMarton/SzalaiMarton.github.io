const username = "SzalaiMarton";
const featuredRepos = ["Webfejl_projekt", "TD-game", "chess", "gps"];
const repoList = document.querySelector("#repo-list");
const repoError = document.querySelector("#repo-error");

async function loadPublicRepositories() {
  try {
    const response = await fetch(
      `https://api.github.com/users/${username}/repos?type=owner&sort=updated&per_page=100`,
      { headers: { Accept: "application/vnd.github+json" } }
    );
    if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);
    const repositories = await response.json();

    // This unauthenticated endpoint returns public repositories only.
    // Show only the featured repositories, in this order.
    const rank = name => {
      const index = featuredRepos.indexOf(name);
      return index === -1 ? featuredRepos.length : index;
    };
    const visibleRepositories = repositories
      .filter(repo => !repo.fork)
      .sort((a, b) => (rank(a.name) - rank(b.name)) || (b.stargazers_count - a.stargazers_count) || (new Date(b.pushed_at) - new Date(a.pushed_at)))
      .filter(repo => rank(repo.name) < featuredRepos.length);

    repoList.replaceChildren();

    if (!visibleRepositories.length) {
      repoList.innerHTML = '<p class="repo-message">No public repositories to display yet.</p>';
      return;
    }

    for (const repo of visibleRepositories) {
      const link = document.createElement("a");
      link.className = "repo-item";
      link.href = repo.html_url;
      link.target = "_blank";
      link.rel = "noreferrer";

      const details = document.createElement("div");
      const name = document.createElement("div");
      name.className = "repo-name";
      name.textContent = repo.name;

      const description = document.createElement("div");
      description.className = "repo-description";
      description.textContent = repo.description || "No description provided.";

      const stats = document.createElement("div");
      stats.className = "repo-stats";
      stats.textContent = `${repo.language || "CODE"}  ·  ★ ${repo.stargazers_count}`;

      details.append(name, description);
      link.append(details, stats);
      repoList.append(link);
    }
  } catch (error) {
    repoList.replaceChildren();
    repoError.hidden = false;
  }
}

loadPublicRepositories();
