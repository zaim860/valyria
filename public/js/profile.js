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

  // Initialize UI with localStorage data first (prevents blank screen)
  updateUserInterface(userData);

  // Function to update UI with fresh user data
  function updateUserInterface(user) {
    // Update basic info
    document.getElementById('user-name').textContent = user.username || 'Unknown User';
    document.getElementById('user-email').textContent = user.email || 'No email';
    document.getElementById('user-points').textContent = user.points || 0;

    // Update level display using persistent title from database
    // Fallback to calculating from points if title fields are missing
    let userTitle = user.title || user.highest_title_achieved;
    
    if (!userTitle || userTitle === 'Novice') {
      // Calculate title from points if missing or old format
      const points = user.points || 0;
      if (points >= 1500) userTitle = 'Grand Master';
      else if (points >= 1000) userTitle = 'Advanced Mage';
      else if (points >= 600) userTitle = 'Skilled Practitioner';
      else if (points >= 300) userTitle = 'Dedicated Scholar';
      else if (points >= 100) userTitle = 'Aspiring Student';
      else userTitle = 'Novice Apprentice';
    }
    
    // Calculate level number based on title (for display purposes)
    function getLevelFromTitle(title) {
      switch(title) {
        case 'Grand Master': return 6;
        case 'Advanced Mage': return 5;
        case 'Skilled Practitioner': return 4;
        case 'Dedicated Scholar': return 3;
        case 'Aspiring Student': return 2;
        default: return 1;
      }
    }
    
    document.getElementById('user-level').textContent = getLevelFromTitle(userTitle);
    document.getElementById('level-title').textContent = userTitle;

    // Update progress bar - if Grand Master, show completion
    updateProgressBar(user.points, userTitle);

    // Update spell creation section
    updateSpellCreationSection(user);
  }

  // Update progress bar
  function updateProgressBar(points, title) {
    if (title === 'Grand Master') {
      // Grand Master - show completed
      document.getElementById('points-progress').style.width = '100%';
      document.getElementById('points-next').textContent = 'Grand Master achieved! 🎉';
    } else {
      // Still progressing
      const milestones = [100, 300, 600, 1000, 1500, 2000];
      let nextMilestone = milestones.find(m => m > points) || 2000;
      let prevMilestone = milestones.filter(m => m <= points).pop() || 0;
      
      const progress = ((points - prevMilestone) / (nextMilestone - prevMilestone)) * 100;
      document.getElementById('points-progress').style.width = `${Math.min(progress, 100)}%`;
      document.getElementById('points-next').textContent = `Next milestone: ${nextMilestone} pts`;
    }
  }

  // Update spell creation section
  function updateSpellCreationSection(user) {
    const spellCreationSection = document.getElementById('spell-creation-section');
    const currentPoints = user.points || 0;
    
    // Get user title with fallback logic
    let userTitle = user.title || user.highest_title_achieved;
    let highestTitle = user.highest_title_achieved;
    
    if (!userTitle || userTitle === 'Novice') {
      // Calculate from points if missing
      if (currentPoints >= 1500) userTitle = 'Grand Master';
      else if (currentPoints >= 1000) userTitle = 'Advanced Mage';
      else if (currentPoints >= 600) userTitle = 'Skilled Practitioner';
      else if (currentPoints >= 300) userTitle = 'Dedicated Scholar';
      else if (currentPoints >= 100) userTitle = 'Aspiring Student';
      else userTitle = 'Novice Apprentice';
    }
    
    if (!highestTitle || highestTitle === 'Novice') {
      highestTitle = userTitle; // Use current title as highest if missing
    }
    
    if (userTitle === 'Grand Master' || highestTitle === 'Grand Master' || currentPoints >= 1500) {
      // Grand Master - show unlocked form
      spellCreationSection.style.display = 'block';
      spellCreationSection.classList.remove('locked');
      document.getElementById('spell-creation-progress').style.display = 'none';
      
      // Update subtitle for Grand Masters
      document.querySelector('.section-subtitle').innerHTML = `
        ✨ <strong>Welcome, Grand Master!</strong><br>
        You have unlocked the ability to create your own spells for the academy.
      `;
    } else {
      // Not Grand Master - show locked teaser
      spellCreationSection.style.display = 'block';
      spellCreationSection.classList.add('locked');
      
      const pointsNeeded = Math.max(0, 1500 - currentPoints);
      const progressPercent = Math.min((currentPoints / 1500) * 100, 100);
      
      // Update the subtitle
      if (pointsNeeded > 0) {
        document.querySelector('.section-subtitle').innerHTML = `
          🔒 <strong>Unlock spell creation by reaching Grand Master status!</strong><br>
          You need <strong>${pointsNeeded} more points</strong> to create your own spells.
        `;
      } else {
        document.querySelector('.section-subtitle').innerHTML = `
          🔒 <strong>You've reached 1500 points!</strong><br>
          Your Grand Master title is being processed. Refresh the page to see your new abilities.
        `;
      }
      
      // Show and update progress indicator
      const progressIndicator = document.getElementById('spell-creation-progress');
      progressIndicator.style.display = 'block';
      
      document.getElementById('grandmaster-progress-fill').style.width = `${progressPercent}%`;
      document.getElementById('grandmaster-progress-text').textContent = 
        `${currentPoints} / 1500 points (${Math.round(progressPercent)}%)`;
      
      // Disable form inputs
      const formInputs = spellCreationSection.querySelectorAll('input, textarea, button');
      formInputs.forEach(input => {
        input.disabled = true;
        if (input.type !== 'submit') {
          input.placeholder = 'Unlock at Grand Master level...';
        }
      });
      
      // Update button text
      const createBtn = document.querySelector('.create-spell-btn');
      if (createBtn) {
        createBtn.innerHTML = `
          <span class="btn-icon">🔒</span>
          Unlock at 1500 Points (Grand Master)
        `;
      }
    }
  }

  // Load profile data
  async function loadProfile() {
    try {
      // First, get fresh user data from server
      const userResponse = await makeAuthenticatedRequest(`/api/users/${userData.user_id}`);
      if (userResponse.ok) {
        freshUserData = await userResponse.json();
        // Update localStorage with fresh data
        localStorage.setItem('userData', JSON.stringify(freshUserData));
        // Update UI with fresh data
        updateUserInterface(freshUserData);
      } else {
        // Fallback to localStorage data if server request fails
        updateUserInterface(userData);
      }

      // Load user spells (authenticated)
      const spellsResponse = await makeAuthenticatedRequest(`/api/users/${userData.user_id}/spells`);
      if (spellsResponse.ok) {
        userSpells = await spellsResponse.json();
        document.getElementById('spell-count').textContent = userSpells.length || 0;
        
        const totalValue = userSpells.reduce((sum, spell) => sum + spell.cost, 0);
        document.getElementById('spell-value').textContent = `Total value: ${totalValue} points`;
      }

      // Load user houses (authenticated)
      const housesResponse = await makeAuthenticatedRequest(`/api/users/${userData.user_id}/houses`);
      if (housesResponse.ok) {
        userHouses = await housesResponse.json();
        document.getElementById('house-count').textContent = userHouses.length || 0;
        
        if (userHouses.length > 0) {
          const houseNames = userHouses.map(house => house.name).join(', ');
          document.getElementById('house-names').textContent = houseNames;
        }
      }

      // Load achievements (use fresh user data)
      loadAchievements(freshUserData);
      
      // Load recent activity
      loadRecentActivity(freshUserData);

      // Initialize collections display
      displaySpellsCollection();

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

  function loadAchievements(user) {
    const container = document.getElementById('achievements-grid');
    const points = user.points || 0;
    const userTitle = user.title || user.highest_title_achieved || 'Novice Apprentice';
    
    // Get spell and house counts
    const spellCount = parseInt(document.getElementById('spell-count').textContent) || 0;
    const houseCount = parseInt(document.getElementById('house-count').textContent) || 0;
    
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
        unlocked: spellCount > 0
      },
      {
        icon: '🏰',
        title: 'House Member',
        desc: 'Join a magical house',
        unlocked: houseCount > 0
      },
      {
        icon: '✨',
        title: 'Spell Master',
        desc: 'Collect 5 spells in your spellbook',
        unlocked: spellCount >= 5
      },
      {
        icon: '🏛️',
        title: 'House Collector',
        desc: 'Join all 4 magical houses',
        unlocked: houseCount >= 4
      },
      {
        icon: '👑',
        title: 'Grand Master',
        desc: 'Reach Grand Master status',
        unlocked: userTitle === 'Grand Master'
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

  function loadRecentActivity(user) {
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
        title: `Earned ${user.points || 0} points`,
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

  // Toggle functions for collections
  window.showSpellsCollection = function() {
    // Update toggle buttons
    document.getElementById('spells-toggle').classList.add('active');
    document.getElementById('houses-toggle').classList.remove('active');
    
    // Show/hide sections
    document.getElementById('spells-collection-section').classList.add('active');
    document.getElementById('houses-collection-section').classList.remove('active');
    
    // Load spells
    displaySpellsCollection();
  };

  window.showHousesCollection = function() {
    // Update toggle buttons
    document.getElementById('houses-toggle').classList.add('active');
    document.getElementById('spells-toggle').classList.remove('active');
    
    // Show/hide sections
    document.getElementById('houses-collection-section').classList.add('active');
    document.getElementById('spells-collection-section').classList.remove('active');
    
    // Load houses
    displayHousesCollection();
  };

  function displaySpellsCollection() {
    const container = document.getElementById('spells-collection');
    
    if (userSpells.length === 0) {
      container.innerHTML = `
        <div class="empty-collection">
          <h4>No Spells Yet</h4>
          <p>You haven't collected any spells yet. Visit the Magical Shop to purchase your first spell!</p>
          <a href="/shop" class="shop-link">Browse Spells</a>
        </div>
      `;
    } else {
      container.innerHTML = userSpells.map(spell => `
        <div class="collection-item spell">
          <div class="item-icon">✨</div>
          <div class="item-header">
            <div>
              <h4 class="item-name">${spell.name}</h4>
              <div class="item-cost">${spell.cost} pts</div>
            </div>
          </div>
          <p class="item-description">${spell.description}</p>
          <div class="item-date">
            📅 Acquired: ${new Date(spell.acquired_at).toLocaleDateString()}
          </div>
        </div>
      `).join('');
    }
  }

  function displayHousesCollection() {
    const container = document.getElementById('houses-collection');
    
    if (userHouses.length === 0) {
      container.innerHTML = `
        <div class="empty-collection">
          <h4>No House Memberships</h4>
          <p>You haven't joined any magical houses yet. Visit the Magical Shop to join your first house!</p>
          <a href="/shop" class="shop-link">Browse Houses</a>
        </div>
      `;
    } else {
      container.innerHTML = userHouses.map(house => `
        <div class="collection-item house">
          <div class="item-icon">🏰</div>
          <div class="item-header">
            <div>
              <h4 class="item-name">${house.name}</h4>
              <div class="item-cost">${house.cost} pts</div>
            </div>
          </div>
          <p class="item-description">${house.description}</p>
          <div class="item-date">
            🎉 Joined: ${new Date(house.joined_at).toLocaleDateString()}
          </div>
        </div>
      `).join('');
    }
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

  // Handle spell creation form submission
  const spellForm = document.getElementById('spell-creation-form');
  if (spellForm) {
    spellForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const formData = new FormData(spellForm);
      const spellData = {
        name: formData.get('name').trim(),
        description: formData.get('description').trim(),
        cost: parseInt(formData.get('cost'))
      };

      // Basic validation
      if (!spellData.name || !spellData.description || !spellData.cost || spellData.cost < 1) {
        showNotification('Please fill in all fields with valid data', 'error');
        return;
      }

      try {
        const response = await makeAuthenticatedRequest(`/api/users/${freshUserData.user_id}/create-spell`, {
          method: 'POST',
          body: JSON.stringify(spellData)
        });

        const result = await response.json();

        if (response.ok) {
          showNotification(`Spell "${result.name}" created successfully!`, 'success');
          spellForm.reset();
          // Refresh the page to show updated spell list
          setTimeout(() => {
            window.location.reload();
          }, 2000);
        } else {
          showNotification(result.message || 'Failed to create spell', 'error');
        }
      } catch (error) {
        console.error('Error creating spell:', error);
        showNotification('Error creating spell. Please try again.', 'error');
      }
    });
  }
});