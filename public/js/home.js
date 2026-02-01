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

  // Load user stats and challenges
  async function loadDashboard() {
    try {
      // Load challenges (public endpoint)
      const challengesResponse = await fetch('/api/challenges');
      const challenges = await challengesResponse.json();
      displayChallenges(challenges);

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

  function displayChallenges(challenges) {
    const container = document.getElementById('challenges-list');
    
    if (!challenges || challenges.length === 0) {
      container.innerHTML = '<div class="loading">No challenges available</div>';
      return;
    }

    container.innerHTML = challenges.map(challenge => `
      <div class="challenge-item">
        <div class="challenge-info">
          <h4>${challenge.description}</h4>
          <p>Created by User ${challenge.creator_id}</p>
        </div>
        <div style="display: flex; align-items: center;">
          <span class="challenge-points">${challenge.points} pts</span>
          <button class="complete-btn" onclick="completeChallenge(${challenge.challenge_id}, ${challenge.points})">
            Complete
          </button>
        </div>
      </div>
    `).join('');
  }

  // Make functions global so they can be called from HTML onclick
  window.completeChallenge = async function(challengeId, points) {
    try {
      const response = await makeAuthenticatedRequest(`/api/challenges/${challengeId}`, {
        method: 'POST',
        body: JSON.stringify({
          user_id: userData.user_id,
          details: 'Completed via dashboard'
        })
      });

      if (response.ok) {
        // Update points in localStorage and display
        userData.points = (userData.points || 0) + points;
        localStorage.setItem('userData', JSON.stringify(userData));
        document.getElementById('user-points').textContent = userData.points;
        
        alert(`Challenge completed! You earned ${points} points.`);
        loadDashboard(); // Reload to refresh data
      } else {
        const error = await response.json();
        alert(error.message || 'Error completing challenge');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error completing challenge');
    }
  };

  window.showCreateChallenge = function() {
    console.log('showCreateChallenge called');
    const modal = document.getElementById('create-modal');
    if (modal) {
      modal.hidden = false;
      console.log('Modal shown');
      // Focus on first input for better UX
      const descInput = document.getElementById('description');
      if (descInput) {
        setTimeout(() => descInput.focus(), 100);
      }
    } else {
      console.error('Modal not found when trying to show!');
    }
  };

  window.hideCreateChallenge = function() {
    console.log('hideCreateChallenge called');
    const modal = document.getElementById('create-modal');
    const form = document.getElementById('create-challenge-form');
    if (modal) {
      modal.hidden = true;
      console.log('Modal hidden');
    }
    if (form) {
      form.reset();
    }
  };

  // Ensure modal is hidden on page load
  const modal = document.getElementById('create-modal');
  if (modal) {
    modal.hidden = true;
    console.log('Modal hidden on page load');
  } else {
    console.error('Modal not found!');
  }

  // Close modal when clicking outside
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target.id === 'create-modal') {
        window.hideCreateChallenge();
      }
    });
  }

  // Close modal with ESC key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const modal = document.getElementById('create-modal');
      if (modal && !modal.hidden) {
        window.hideCreateChallenge();
      }
    }
  });

  // Handle create challenge form
  const form = document.getElementById('create-challenge-form');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const formData = new FormData(e.target);
      const challengeData = {
        user_id: userData.user_id,
        description: formData.get('description'),
        points: parseInt(formData.get('points'))
      };

      try {
        const response = await makeAuthenticatedRequest('/api/challenges', {
          method: 'POST',
          body: JSON.stringify(challengeData)
        });

        if (response.ok) {
          window.hideCreateChallenge();
          loadDashboard(); // Reload challenges
          alert('Challenge created successfully!');
        } else {
          const error = await response.json();
          alert(error.message || 'Error creating challenge');
        }
      } catch (error) {
        console.error('Error:', error);
        alert('Error creating challenge');
      }
    });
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