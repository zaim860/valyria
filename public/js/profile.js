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

  // Update user info
  document.getElementById('user-name').textContent = userData.username || 'Unknown User';
  document.getElementById('user-email').textContent = userData.email || 'No email';
  document.getElementById('user-points').textContent = userData.points || 0;

  // Calculate user level based on points
  function calculateLevel(points) {
    if (points < 100) return { level: 1, title: 'Novice Apprentice' };
    if (points < 300) return { level: 2, title: 'Aspiring Student' };
    if (points < 600) return { level: 3, title: 'Dedicated Scholar' };
    if (points < 1000) return { level: 4, title: 'Skilled Practitioner' };
    if (points < 1500) return { level: 5, title: 'Advanced Mage' };
    return { level: 6, title: 'Master Wizard' };
  }

  // Update level display
  const levelInfo = calculateLevel(userData.points || 0);
  document.getElementById('user-level').textContent = levelInfo.level;
  document.getElementById('level-title').textContent = levelInfo.title;

  // Update progress bar
  function updateProgressBar() {
    const points = userData.points || 0;
    const milestones = [100, 300, 600, 1000, 1500, 2000];
    let nextMilestone = milestones.find(m => m > points) || 2000;
    let prevMilestone = milestones.filter(m => m <= points).pop() || 0;
    
    const progress = ((points - prevMilestone) / (nextMilestone - prevMilestone)) * 100;
    document.getElementById('points-progress').style.width = `${Math.min(progress, 100)}%`;
    document.getElementById('points-next').textContent = `Next milestone: ${nextMilestone} pts`;
  }

  updateProgressBar();

  // Load profile data
  async function loadProfile() {
    try {
      // Load user spells (authenticated)
      const spellsResponse = await makeAuthenticatedRequest(`/api/users/${userData.user_id}/spells`);
      if (spellsResponse.ok) {
        const spells = await spellsResponse.json();
        document.getElementById('spell-count').textContent = spells.length || 0;
        
        const totalValue = spells.reduce((sum, spell) => sum + spell.cost, 0);
        document.getElementById('spell-value').textContent = `Total value: ${totalValue} points`;
      }

      // Load user houses (authenticated)
      const housesResponse = await makeAuthenticatedRequest(`/api/users/${userData.user_id}/houses`);
      if (housesResponse.ok) {
        const houses = await housesResponse.json();
        document.getElementById('house-count').textContent = houses.length || 0;
        
        if (houses.length > 0) {
          const houseNames = houses.map(house => house.name).join(', ');
          document.getElementById('house-names').textContent = houseNames;
        }
      }

      // Load achievements
      loadAchievements();
      
      // Load recent activity
      loadRecentActivity();

    } catch (error) {
      console.error('Error loading profile:', error);
      // If token is invalid, redirect to login
      if (error.message.includes('401')) {
        localStorage.removeItem('userData');
        localStorage.removeItem('authToken');
        window.location.href = '/intro';
      }
    }
  }

  function loadAchievements() {
    const container = document.getElementById('achievements-grid');
    const points = userData.points || 0;
    
    const achievements = [
      {
        icon: '🌟',
        title: 'First Steps',
        desc: 'Join Magical Academia',
        unlocked: true
      },
      {
        icon: '💯',
        title: 'Century Club',
        desc: 'Earn 100 points',
        unlocked: points >= 100
      },
      {
        icon: '📚',
        title: 'Spell Collector',
        desc: 'Purchase your first spell',
        unlocked: document.getElementById('spell-count').textContent > 0
      },
      {
        icon: '🏰',
        title: 'House Member',
        desc: 'Join a magical house',
        unlocked: document.getElementById('house-count').textContent > 0
      },
      {
        icon: '⚡',
        title: 'Power User',
        desc: 'Earn 500 points',
        unlocked: points >= 500
      },
      {
        icon: '👑',
        title: 'Master Wizard',
        desc: 'Reach 1000 points',
        unlocked: points >= 1000
      }
    ];

    container.innerHTML = achievements.map(achievement => `
      <div class="achievement-card ${achievement.unlocked ? 'unlocked' : ''}">
        <div class="achievement-icon">${achievement.icon}</div>
        <div class="achievement-title">${achievement.title}</div>
        <div class="achievement-desc">${achievement.desc}</div>
      </div>
    `).join('');
  }

  function loadRecentActivity() {
    const container = document.getElementById('activity-timeline');
    
    // Simulate recent activity based on user data
    const activities = [
      {
        icon: '🎉',
        title: 'Welcome to Magical Academia!',
        desc: 'Your magical journey has begun',
        time: 'Today'
      },
      {
        icon: '⭐',
        title: `Earned ${userData.points || 0} points`,
        desc: 'Keep completing challenges to earn more',
        time: 'Recently'
      }
    ];

    // Add spell-related activity if user has spells
    const spellCount = parseInt(document.getElementById('spell-count').textContent);
    if (spellCount > 0) {
      activities.splice(1, 0, {
        icon: '📚',
        title: `Collected ${spellCount} spell${spellCount > 1 ? 's' : ''}`,
        desc: 'Your magical abilities are growing',
        time: 'Recently'
      });
    }

    // Add house-related activity if user has houses
    const houseCount = parseInt(document.getElementById('house-count').textContent);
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

  // Load profile on page load
  loadProfile();
});