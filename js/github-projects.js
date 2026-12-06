function repositoryPath(url) {
    return url.pathname.replace(/\/$/, '').toLowerCase();
}

function createRepositoryRow(repository, repositoryUrl, template) {
    const row = template.content.cloneNode(true);
    const description = row.querySelector('.project-description');
    description.textContent = repository.description || 'No description provided.';
    description.title = description.textContent;

    if (repository.language) {
        const language = row.querySelector('.github-project-language');
        language.textContent = repository.language;
        language.hidden = false;
    }

    const repoLink = row.querySelector('.github-repo-link');
    repoLink.textContent = repository.name;
    repoLink.title = repository.name;
    repoLink.href = repositoryUrl.href;

    if (repository.homepage && URL.canParse(repository.homepage)) {
        const homepage = new URL(repository.homepage);
        if (homepage.protocol === 'https:' || homepage.protocol === 'http:') {
            const demoLink = row.querySelector('.github-demo-link');
            demoLink.href = homepage.href;
            demoLink.setAttribute('aria-label', `Live demo for ${repository.name}`);
            demoLink.hidden = false;
        }
    }

    return row;
}

async function loadGitHubProjects() {
    const list = document.getElementById('github-projects-list');
    const scrollHint = document.getElementById('github-projects-scroll-hint');
    const status = document.getElementById('github-projects-status');
    const template = document.getElementById('github-project-template');
    const profile = new URL(document.getElementById('github-profile').href);
    const featuredPaths = new Set();

    for (const link of document.querySelectorAll('#projects .project-links a')) {
        const url = new URL(link.href);
        if (url.origin === profile.origin) {
            featuredPaths.add(repositoryPath(url));
        }
    }

    status.textContent = 'Loading GitHub repositories…';
    let pageUrl = `https://api.github.com/users${profile.pathname}/repos?type=owner&sort=created&direction=desc&per_page=100`;

    try {
        while (pageUrl) {
            const response = await fetch(pageUrl, {
                headers: { Accept: 'application/vnd.github+json' },
                cache: 'no-cache',
                signal: AbortSignal.timeout(10000),
            });
            if (!response.ok) {
                throw new Error(`GitHub returned ${response.status}`);
            }

            const repositories = await response.json();
            const rows = document.createDocumentFragment();
            for (const repository of repositories) {
                const url = new URL(repository.html_url);
                const path = repositoryPath(url);
                if (url.origin === profile.origin && !featuredPaths.has(path)) {
                    rows.append(createRepositoryRow(repository, url, template));
                    featuredPaths.add(path);
                }
            }
            list.append(rows);
            list.hidden = list.childElementCount === 0;
            if (scrollHint.hidden && list.childElementCount > 5) {
                scrollHint.hidden = false;
                list.tabIndex = 0;
                list.setAttribute('aria-describedby', scrollHint.id);
            }

            const links = response.headers.get('link');
            pageUrl = links?.match(/<([^>]+)>;\s*rel="next"/)?.[1];
        }

        status.textContent = list.childElementCount ? '' : 'No additional public repositories to display.';
    } catch {
        status.textContent = 'Some repositories may be missing. Browse on GitHub for the full list.';
    }
}

loadGitHubProjects();
