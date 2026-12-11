// --- 1. Authentication Logic (Starts on login.html on every fresh visit) ---
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const alertBox = document.getElementById('login-alert');

        if (email === "admin@cinestream.com" && password === "cinema123") {
            sessionStorage.setItem('userLoggedIn', 'true');
            window.location.href = "index.html";
        } else {
            alertBox.style.display = "block";
            alertBox.textContent = "Oops! Wrong email or password — try again!";
        }
    });
}

function checkAuth() {
    const isLoggedIn = sessionStorage.getItem('userLoggedIn');
    const currentPage = window.location.pathname.split("/").pop();

    if (!isLoggedIn && currentPage !== "login.html") {
        window.location.href = "login.html";
    }
}

function logout() {
    sessionStorage.removeItem('userLoggedIn');
    window.location.href = "login.html";
}

checkAuth();

// --- 2. Gather Live Watchlist Data for Dashboard & Charts ---
function getCombinedWatchlistStats() {
    const defaultStatuses = JSON.parse(localStorage.getItem('cineStreamDefaultStatuses')) || {};
    const savedShows = JSON.parse(localStorage.getItem('cineStreamShows')) || [];

    // Matches the 6 built-in shows in watchlist.html
    const defaultItems = [
        { id: 'default-1', format: 'TV Series', status: defaultStatuses['default-1'] || 'Completed' },
        { id: 'default-2', format: 'Movie', status: defaultStatuses['default-2'] || 'Up Next' },
        { id: 'default-3', format: 'Movie', status: defaultStatuses['default-3'] || 'Completed' },
        { id: 'default-4', format: 'Movie', status: defaultStatuses['default-4'] || 'Completed' },
        { id: 'default-5', format: 'Movie', status: defaultStatuses['default-5'] || 'Completed' },
        { id: 'default-6', format: 'Anime', status: defaultStatuses['default-6'] || 'Watching' }
    ];

    const allShows = [...defaultItems, ...savedShows];

    const formatCounts = { Anime: 0, 'TV Series': 0, Movie: 0 };
    const statusCounts = { Watching: 0, Completed: 0, 'Up Next': 0 };

    allShows.forEach(item => {
        if (formatCounts[item.format] !== undefined) formatCounts[item.format]++;
        if (statusCounts[item.status] !== undefined) statusCounts[item.status]++;
    });

    return { formatCounts, statusCounts, total: allShows.length };
}

// --- 3. Initialize Charts & Load Saved Data on Page Load ---
document.addEventListener("DOMContentLoaded", function () {
    const stats = getCombinedWatchlistStats();

    // Update the "Watching Now" counter on index.html
    const statListItems = document.querySelectorAll('.mini-stat-list li');
    if (statListItems.length > 0) {
        statListItems[0].innerHTML = `🍿 <b>Watching Now:</b> ${stats.statusCounts.Watching} Series/Movies`;
    }

    // Chart 1: Shows by Format (Bar Chart)
    const monthlyCtx = document.getElementById('monthlyChart');
    if (monthlyCtx) {
        new Chart(monthlyCtx, {
            type: 'bar',
            data: {
                labels: ['Anime', 'TV Series', 'Movies'],
                datasets: [{
                    label: 'Number of Shows',
                    data: [
                        stats.formatCounts['Anime'],
                        stats.formatCounts['TV Series'],
                        stats.formatCounts['Movie']
                    ],
                    backgroundColor: ['#EF8DB3', '#B4DAE8', '#FCEEA8'],
                    borderRadius: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { ticks: { color: '#4A3F55', font: { weight: 'bold' } }, grid: { display: false } },
                    y: { beginAtZero: true, ticks: { stepSize: 1, color: '#7D7089' }, grid: { color: '#F1EBF4' } }
                }
            }
        });
    }

    // Chart 2: Watchlist Progress Breakdown (Doughnut Chart)
    const genreCtx = document.getElementById('genreChart');
    if (genreCtx) {
        new Chart(genreCtx, {
            type: 'doughnut',
            data: {
                labels: ['Completed', 'Watching', 'Up Next'],
                datasets: [{
                    data: [
                        stats.statusCounts['Completed'],
                        stats.statusCounts['Watching'],
                        stats.statusCounts['Up Next']
                    ],
                    backgroundColor: ['#BEE076', '#EF8DB3', '#B1E4E3'],
                    borderColor: '#FFFFFF',
                    borderWidth: 3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: { color: '#4A3F55', font: { weight: 'bold' }, usePointStyle: true },
                        position: 'bottom'
                    }
                }
            }
        });
    }

    // Load saved watchlist items, statuses, and review notes
    loadSavedShows();
    loadDefaultStatuses();
    loadSavedReviews();
});

// --- 4. Watchlist Filter, Quick Add & Status Persistence ---
function filterWatchlist() {
    const searchInput = document.getElementById('searchInput').value.toLowerCase();
    const categoryFilter = document.getElementById('categoryFilter').value.toLowerCase();
    const tableRows = document.querySelectorAll('#watchlistTable tbody tr');

    tableRows.forEach(row => {
        const titleText = row.children[0].textContent.toLowerCase();
        const formatBadge = row.children[1].textContent.toLowerCase();
        const genreText = row.children[2].textContent.toLowerCase();

        const matchesSearch = titleText.includes(searchInput) || genreText.includes(searchInput);
        const matchesCategory = categoryFilter === 'all' || formatBadge.includes(categoryFilter);

        row.style.display = (matchesSearch && matchesCategory) ? '' : 'none';
    });
}

function getFormatBadgeClass(format) {
    if (format === 'TV Series') {
        return 'badge-blue';
    } else if (format === 'Movie') {
        return 'badge-yellow';
    } else {
        return 'badge-lilac';
    }
}

function getStatusStyles(status) {
    if (status === 'Completed') {
        return { selectClass: 'status-completed', barWidth: '100%', barColor: '#BEE076', label: 'Completed!' };
    } else if (status === 'Up Next') {
        return { selectClass: 'status-upnext', barWidth: '0%', barColor: '#B1E4E3', label: 'Not started' };
    } else {
        return { selectClass: 'status-watching', barWidth: '45%', barColor: '#EF8DB3', label: 'In progress' };
    }
}

function applyStatusVisuals(row, status, isNewShow = false) {
    const select = row.querySelector('.status-select');
    const barFill = row.querySelector('.progress-fill');
    const label = row.querySelector('.progress-label');
    const styleInfo = getStatusStyles(status);

    select.className = 'status-select ' + styleInfo.selectClass;
    select.value = status;

    if (barFill) {
        barFill.style.width = styleInfo.barWidth;
        barFill.style.backgroundColor = styleInfo.barColor;
    }
    if (label && isNewShow) {
        label.textContent = styleInfo.label;
    }
}

function changeRowStatus(selectElement) {
    const row = selectElement.closest('tr');
    const newStatus = selectElement.value;
    const rowId = row.getAttribute('data-id');
    const customIndex = row.getAttribute('data-custom-index');

    applyStatusVisuals(row, newStatus, customIndex !== null);

    if (customIndex !== null) {
        const savedShows = JSON.parse(localStorage.getItem('cineStreamShows')) || [];
        if (savedShows[customIndex]) {
            savedShows[customIndex].status = newStatus;
            localStorage.setItem('cineStreamShows', JSON.stringify(savedShows));
        }
    }

    if (rowId) {
        const defaultStatuses = JSON.parse(localStorage.getItem('cineStreamDefaultStatuses')) || {};
        defaultStatuses[rowId] = newStatus;
        localStorage.setItem('cineStreamDefaultStatuses', JSON.stringify(defaultStatuses));
    }
}

function renderShowRow(show, index) {
    const tbody = document.querySelector('#watchlistTable tbody');
    if (!tbody) return;

    const status = show.status || 'Watching';
    const styleInfo = getStatusStyles(status);
    const badgeClass = getFormatBadgeClass(show.format);

    const newRow = document.createElement('tr');
    newRow.setAttribute('data-custom-index', index);
    newRow.innerHTML = `
        <td><b>${show.title}</b></td>
        <td><span class="badge ${badgeClass}">${show.format}</span></td>
        <td>${show.genre}</td>
        <td style="min-width: 120px;">
            <div class="progress-bg"><div class="progress-fill" style="width: ${styleInfo.barWidth}; background-color: ${styleInfo.barColor};"></div></div>
            <small class="progress-label">${styleInfo.label}</small>
        </td>
        <td><b>⭐ ${show.rating}</b></td>
        <td>
            <select class="status-select ${styleInfo.selectClass}" onchange="changeRowStatus(this)">
                <option value="Watching" ${status === 'Watching' ? 'selected' : ''}>Watching</option>
                <option value="Completed" ${status === 'Completed' ? 'selected' : ''}>Completed</option>
                <option value="Up Next" ${status === 'Up Next' ? 'selected' : ''}>Up Next</option>
            </select>
        </td>
    `;
    tbody.prepend(newRow);
}

function addShowRow() {
    const title = document.getElementById('newTitle').value.trim();
    const format = document.getElementById('newFormat').value;
    const genre = document.getElementById('newGenre').value.trim() || 'Drama';
    const rating = document.getElementById('newRating').value.trim() || '9.0';
    const status = document.getElementById('newStatus').value;

    if (!title) {
        alert("Please type a show title first!");
        return;
    }

    const savedShows = JSON.parse(localStorage.getItem('cineStreamShows')) || [];
    const newShow = { title, format, genre, rating, status };
    savedShows.push(newShow);
    localStorage.setItem('cineStreamShows', JSON.stringify(savedShows));

    renderShowRow(newShow, savedShows.length - 1);

    document.getElementById('newTitle').value = '';
    document.getElementById('newGenre').value = '';
    document.getElementById('newRating').value = '';
}

function loadSavedShows() {
    const tbody = document.querySelector('#watchlistTable tbody');
    if (!tbody) return;

    const savedShows = JSON.parse(localStorage.getItem('cineStreamShows')) || [];
    savedShows.forEach((show, index) => renderShowRow(show, index));
}

function loadDefaultStatuses() {
    const defaultStatuses = JSON.parse(localStorage.getItem('cineStreamDefaultStatuses')) || {};
    Object.keys(defaultStatuses).forEach(rowId => {
        const row = document.querySelector(`tr[data-id="${rowId}"]`);
        if (row) {
            applyStatusVisuals(row, defaultStatuses[rowId], false);
        }
    });
}

// --- 5. Review Log Add & Persistent Storage ---
function renderReviewRow(review) {
    const tbody = document.querySelector('#reviewsTable tbody');
    if (!tbody) return;

    const newRow = document.createElement('tr');
    newRow.innerHTML = `
        <td><b>${review.title}</b></td>
        <td>${review.date}</td>
        <td>${review.rating}</td>
        <td>${review.note}</td>
    `;
    tbody.prepend(newRow);
}

function addReviewRow() {
    const title = document.getElementById('revTitle').value.trim();
    const date = document.getElementById('revDate').value.trim() || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const rating = document.getElementById('revRating').value;
    const note = document.getElementById('revNote').value.trim();

    if (!title || !note) {
        alert("Please fill in both the show title and your review note!");
        return;
    }

    const newReview = { title, date, rating, note };

    renderReviewRow(newReview);

    const savedReviews = JSON.parse(localStorage.getItem('cineStreamReviews')) || [];
    savedReviews.push(newReview);
    localStorage.setItem('cineStreamReviews', JSON.stringify(savedReviews));

    document.getElementById('revTitle').value = '';
    document.getElementById('revDate').value = '';
    document.getElementById('revNote').value = '';
}

function loadSavedReviews() {
    const tbody = document.querySelector('#reviewsTable tbody');
    if (!tbody) return;

    const savedReviews = JSON.parse(localStorage.getItem('cineStreamReviews')) || [];
    savedReviews.forEach(review => renderReviewRow(review));
}
