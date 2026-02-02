// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
  // Check if user is logged in
  const userData = JSON.parse(localStorage.getItem('userData') || '{}');
  const authToken = localStorage.getItem('authToken');

  if (!userData.user_id || !authToken) {
    window.location.href = '/intro';
    return;
  }

  // Utility function for authenticated requests
  function makeAuthenticatedRequest(url, options = {}) {
    const defaultOptions = {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      }
    };
    
    return fetch(url, { ...defaultOptions, ...options });
  }

  // Update welcome message and stats
  document.getElementById('username').textContent = userData.username || 'Student';
  document.getElementById('user-points').textContent = userData.points || 0;

  // Load dashboard data
  async function loadDashboard() {
    try {
      // Load user spells count (authenticated)
      const spellsResponse = await makeAuthenticatedRequest(`/api/users/${userData.user_id}/spells`);
      if (spellsResponse.ok) {
        const spells = await spellsResponse.json();
        document.getElementById('spell-count').textContent = spells.length || 0;
      }

      // Load user houses count (authenticated)
      const housesResponse = await makeAuthenticatedRequest(`/api/users/${userData.user_id}/houses`);
      if (housesResponse.ok) {
        const houses = await housesResponse.json();
        document.getElementById('house-count').textContent = houses.length || 0;
      }

      // Load recent activity
      loadRecentActivity();

    } catch (error) {
      console.error('Error loading dashboard:', error);
      // If token is invalid, redirect to login
      if (error.message.includes('401')) {
        localStorage.removeItem('userData');
        localStorage.removeItem('authToken');
        window.location.href = '/intro';
      }
    }
  }

  function loadRecentActivity() {
    const container = document.getElementById('recent-activity');
    
    // Simulate recent activity (in a real app, this would come from an API)
    const activities = [
      {
        icon: '⭐',
        title: 'Welcome to Magical Academia!',
        desc: 'Your magical wellness journey begins now',
        time: 'Just now'
      },
      {
        icon: '🎯',
        title: 'Ready for challenges?',
        desc: 'Visit the Challenges page to start earning points',
        time: '1 min ago'
      },
      {
        icon: '🛒',
        title: 'Explore the Magical Shop',
        desc: 'Discover spells and houses waiting for you',
        time: '2 min ago'
      }
    ];

    container.innerHTML = activities.map(activity => `
      <div class="activity-item">
        <div class="activity-icon">${activity.icon}</div>
        <div class="activity-content">
          <div class="activity-title">${activity.title}</div>
          <div class="activity-desc">${activity.desc}</div>
        </div>
        <div class="activity-time">${activity.time}</div>
      </div>
    `).join('');
  }

  // Logout functionality
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.removeItem('userData');
      localStorage.removeItem('authToken');
      window.location.href = '/intro';
    });
  }

  // Load dashboard on page load
  loadDashboard();
});