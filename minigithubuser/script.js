const APIURL = 'https://api.github.com/users/';

const main = document.getElementById('main');
const form = document.getElementById('form');
const search = document.getElementById('search');

// function getUser(username) removed as we are using getUserData with fetch API


// Switching to native fetch to verify requirements "Fetch API" and avoid Axios dependency
async function getUserData(username) {
    try {
        // Show loading state
        main.innerHTML = '<div class="loading">Loading...</div>'; // Simple text loader for now, can be styled

        const res = await fetch(APIURL + username);

        if (!res.ok) {
            if (res.status === 404) throw new Error('No profile with this username');
            throw new Error('Problem fetching data');
        }

        const data = await res.json();

        createUserCard(data);
        getRepos(username);

    } catch (err) {
        createErrorCard(err.message);
    }
}

async function getRepos(username) {
    try {
        const res = await fetch(APIURL + username + '/repos?sort=created');

        if (!res.ok) throw new Error('Problem fetching repos');

        const data = await res.json();

        addReposToCard(data);
    } catch (err) {
        // Fail silently for repos or show msg?
        console.error(err);
    }
}

function createUserCard(user) {
    const cardHTML = `
    <div class="card">
        <div>
            <img src="${user.avatar_url}" alt="${user.name}" class="avatar">
        </div>
        <div class="user-info">
            <h2>${user.name || user.login}</h2>
            <small>@${user.login}</small>
            ${user.bio ? `<p>${user.bio}</p>` : ''}
            
            <ul>
                <li><strong>${user.followers}</strong> <span>Followers</span></li>
                <li><strong>${user.following}</strong> <span>Following</span></li>
                <li><strong>${user.public_repos}</strong> <span>Repos</span></li>
            </ul>

            <div id="repos"></div>
        </div>
    </div>
    `;
    main.innerHTML = cardHTML;
}

function createErrorCard(msg) {
    const cardHTML = `
        <div class="card">
            <h1 class="msg">${msg}</h1>
        </div>
    `;
    main.innerHTML = cardHTML;
}

function addReposToCard(repos) {
    const reposEl = document.getElementById('repos');

    repos
        .slice(0, 5)
        .forEach(repo => {
            const repoLink = document.createElement('a');
            repoLink.classList.add('repo');
            repoLink.href = repo.html_url;
            repoLink.target = '_blank';
            repoLink.innerText = repo.name;

            reposEl.appendChild(repoLink);
        });
}

form.addEventListener('submit', (e) => {
    e.preventDefault();

    const user = search.value;

    if (user) {
        getUserData(user);

        search.value = '';
    }
});
