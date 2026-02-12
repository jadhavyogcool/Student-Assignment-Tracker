/* public/js/app.js */
document.addEventListener('DOMContentLoaded', () => {
    const loginBtn = document.getElementById('login-btn');
    const dashboard = document.getElementById('dashboard');
    const loginSection = document.getElementById('login-section');
    const coursesContainer = document.getElementById('courses-container');
    const logoutBtn = document.getElementById('logout-btn');

    // Check if user is logged in (mock logic for now, will replace with real auth check)
    const token = localStorage.getItem('google_token');
    
    if (token) {
        showDashboard();
    } else {
        showLogin();
    }

    loginBtn.addEventListener('click', () => {
        // Redirect to Netlify Function for Auth
        window.location.href = '/.netlify/functions/auth';
    });
    
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('google_token');
        showLogin();
    });

    async function showDashboard() {
        loginSection.classList.add('hidden');
        dashboard.classList.remove('hidden');
        
        // Fetch Courses
        try {
            const response = await fetch('/.netlify/functions/classroom');
            if (!response.ok) {
                 if (response.status === 401) {
                    // Token expired or invalid
                    localStorage.removeItem('google_token');
                    showLogin();
                    return;
                 }
                 throw new Error('Failed to fetch data');
            }
            const data = await response.json();
            renderCourses(data.courses);
        } catch (error) {
            console.error(error);
            // For demo purposes, if fetch fails (e.g., waiting for backend), show mock data or empty state
            coursesContainer.innerHTML = '<p class="error">Loading courses...</p>';
        }
    }

    function showLogin() {
        dashboard.classList.add('hidden');
        loginSection.classList.remove('hidden');
    }

    function renderCourses(courses) {
        coursesContainer.innerHTML = '';
        if (!courses || courses.length === 0) {
            coursesContainer.innerHTML = '<p>No courses found.</p>';
            return;
        }

        courses.forEach(course => {
            const card = document.createElement('div');
            card.className = 'course-card';
            card.innerHTML = `
                <h3>${course.name}</h3>
                <p>${course.section || ''}</p>
                <div class="actions">
                    <a href="${course.alternateLink}" target="_blank" class="btn-secondary">View in Classroom</a>
                </div>
            `;
            coursesContainer.appendChild(card);
        });
    }
});

// Helper to parse URL params for token after redirect
const params = new URLSearchParams(window.location.search);
const tokenFromUrl = params.get('token');
if (tokenFromUrl) {
    localStorage.setItem('google_token', tokenFromUrl);
    window.history.replaceState({}, document.title, "/");
    window.location.reload();
}
