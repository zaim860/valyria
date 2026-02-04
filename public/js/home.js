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

  // Store fresh user data and collections
  let freshUserData = userData; // Will be updated with fresh data from server
  let userSpells = [];
  let userHouses = [];

  // Update welcome message and stats with initial data
  document.getElementById('username').textContent = userData.username || 'Student';
  document.getElementById('user-points').textContent = userData.points || 0;

  // Load dashboard data
  async function loadDashboard() {
    try {
      // First, get fresh user data from server
      const userResponse = await makeAuthenticatedRequest(`/api/users/${userData.user_id}`);
      if (userResponse.ok) {
        freshUserData = await userResponse.json();
        // Update localStorage with fresh data
        localStorage.setItem('userData', JSON.stringify(freshUserData));
        // Update UI with fresh data
        document.getElementById('username').textContent = freshUserData.username || 'Student';
        document.getElementById('user-points').textContent = freshUserData.points || 0;
      }

      // Load user spells count (authenticated)
      const spellsResponse = await makeAuthenticatedRequest(`/api/users/${userData.user_id}/spells`);
      if (spellsResponse.ok) {
        userSpells = await spellsResponse.json();
        document.getElementById('spell-count').textContent = userSpells.length || 0;
      }

      // Load user houses count (authenticated)
      const housesResponse = await makeAuthenticatedRequest(`/api/users/${userData.user_id}/houses`);
      if (housesResponse.ok) {
        userHouses = await housesResponse.json();
        document.getElementById('house-count').textContent = userHouses.length || 0;
      }

      // Load recent activity with fresh user data
      loadRecentActivity(freshUserData);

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

  function loadRecentActivity(user) {
    const container = document.getElementById('activity-timeline');
    
    // Create activity based on user data (same logic as profile page)
    const activities = [
      {
        icon: '🎉',
        title: 'Welcome to Magical Academia!',
        desc: 'Your magical journey has begun',
        time: 'Today'
      },
      {
        icon: '⭐',
        title: `Earned ${user.points || 0} points`,
        desc: 'Keep completing challenges to earn more',
        time: 'Recently'
      }
    ];

    // Add spell-related activity if user has spells
    const spellCount = userSpells.length || 0;
    if (spellCount > 0) {
      activities.splice(1, 0, {
        icon: '📚',
        title: `Collected ${spellCount} spell${spellCount > 1 ? 's' : ''}`,
        desc: 'Your magical abilities are growing',
        time: 'Recently'
      });
    }

    // Add house-related activity if user has houses
    const houseCount = userHouses.length || 0;
    if (houseCount > 0) {
      activities.splice(1, 0, {
        icon: '🏰',
        title: `Joined ${houseCount} house${houseCount > 1 ? 's' : ''}`,
        desc: 'You are now part of the magical community',
        time: 'Recently'
      });
    }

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