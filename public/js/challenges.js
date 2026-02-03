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

  // Update user points
  document.getElementById('user-points').textContent = userData.points || 0;

  // Load challenges data
  async function loadChallenges() {
    try {
      // Load all challenges
      const challengesResponse = await fetch('/api/challenges');
      const challenges = await challengesResponse.json();
      
      displayChallenges(challenges);
      document.getElementById('total-challenges').textContent = challenges.length || 0;

    } catch (error) {
      console.error('Error loading challenges:', error);
      const container = document.getElementById('challenges-grid');
      container.innerHTML = '<div class="loading">Error loading challenges. Please try again.</div>';
    }
  }

  function displayChallenges(challenges) {
    const container = document.getElementById('challenges-grid');
    
    if (!challenges || challenges.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>No Challenges Available</h3>
          <p>Be the first to create a wellness challenge!</p>
          <button class="create-challenge-btn" onclick="showCreateChallenge()" style="margin-top: 1rem;">
            <span class="btn-icon">⚔️</span>
            Create First Challenge
          </button>
        </div>
      `;
      return;
    }

    container.innerHTML = challenges.map(challenge => `
      <div class="challenge-card">
        <div class="challenge-header">
          <h3 class="challenge-title">${challenge.description}</h3>
          <div class="challenge-points">${challenge.points} pts</div>
        </div>
        <div class="challenge-meta">
          Created by User ${challenge.creator_id} • Challenge #${challenge.challenge_id}
        </div>
        <div class="challenge-actions">
          <button class="complete-btn" onclick="completeChallenge(${challenge.challenge_id}, ${challenge.points})">
            Complete Challenge
          </button>
          <button class="delete-btn" onclick="deleteChallenge(${challenge.challenge_id})">
            Delete Challenge
          </button>
        </div>
      </div>
    `).join('');
  }

  // Make functions global
  window.completeChallenge = async function(challengeId, points) {
    try {
      const response = await makeAuthenticatedRequest(`/api/challenges/${challengeId}`, {
        method: 'POST',
        body: JSON.stringify({
          user_id: userData.user_id,
          details: 'Completed via challenges page'
        })
      });

      if (response.ok) {
        // Update points in localStorage and display
        userData.points = (userData.points || 0) + points;
        localStorage.setItem('userData', JSON.stringify(userData));
        document.getElementById('user-points').textContent = userData.points;
        
        // Show success message
        showSuccessMessage(`Challenge completed! You earned ${points} points.`);
        
      } else {
        const error = await response.json();
        alert(error.message || 'Error completing challenge');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error completing challenge');
    }
  };

  window.deleteChallenge = async function(challengeId) {
    if (!confirm('Are you sure you want to delete this challenge? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await makeAuthenticatedRequest(`/api/challenges/${challengeId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        showSuccessMessage('Challenge deleted successfully!');
        loadChallenges(); // Reload challenges
      } else {
        const error = await response.json();
        alert(error.message || 'Error deleting challenge');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error deleting challenge');
    }
  };

  window.showCreateChallenge = function() {
    const modal = document.getElementById('create-modal');
    if (modal) {
      modal.hidden = false;
      const descInput = document.getElementById('description');
      if (descInput) {
        setTimeout(() => descInput.focus(), 100);
      }
    }
  };

  window.hideCreateChallenge = function() {
    const modal = document.getElementById('create-modal');
    const form = document.getElementById('create-challenge-form');
    if (modal) {
      modal.hidden = true;
    }
    if (form) {
      form.reset();
    }
  };

  function showSuccessMessage(message) {
    // Create a temporary success notification
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #059669;
      color: white;
      padding: 1rem 2rem;
      border-radius: 6px;
      font-weight: 600;
      z-index: 10000;
      animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease';
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }

  // Ensure modal is hidden on page load
  const modal = document.getElementById('create-modal');
  if (modal) {
    modal.hidden = true;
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
          loadChallenges(); // Reload challenges
          showSuccessMessage('Challenge created successfully!');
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

  // Load challenges on page load
  loadChallenges();
});