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

  // Load profile data
  async function loadProfile() {
    try {
      // Load user spells (authenticated)
      const spellsResponse = await makeAuthenticatedRequest(`/api/users/${userData.user_id}/spells`);
      if (spellsResponse.ok) {
        const spells = await spellsResponse.json();
        displayUserSpells(spells);
      }

      // Load user houses (authenticated)
      const housesResponse = await makeAuthenticatedRequest(`/api/users/${userData.user_id}/houses`);
      if (housesResponse.ok) {
        const houses = await housesResponse.json();
        displayUserHouses(houses);
      }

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

  function displayUserSpells(spells) {
    const container = document.getElementById('spells-container');
    
    if (!spells || spells.length === 0) {
      container.innerHTML = '<div class="empty-state">No spells in your spellbook yet.<br>Browse available spells to get started!</div>';
      return;
    }

    container.innerHTML = spells.map(spell => `
      <div class="item-card">
        <h4>${spell.name}</h4>
        <p>${spell.description}</p>
        <div class="item-cost">Cost: ${spell.cost} points</div>
        <div class="item-date">Acquired: ${new Date(spell.acquired_at).toLocaleDateString()}</div>
      </div>
    `).join('');
  }

  function displayUserHouses(houses) {
    const container = document.getElementById('houses-container');
    
    if (!houses || houses.length === 0) {
      container.innerHTML = '<div class="empty-state">You haven\'t joined any houses yet.<br>Browse available houses to join one!</div>';
      return;
    }

    container.innerHTML = houses.map(house => `
      <div class="item-card">
        <h4>${house.name}</h4>
        <p>${house.description}</p>
        <div class="item-cost">Cost: ${house.cost} points</div>
        <div class="item-date">Joined: ${new Date(house.joined_at).toLocaleDateString()}</div>
      </div>
    `).join('');
  }

  window.showAvailableSpells = async function() {
    try {
      const response = await fetch('/api/spells');
      const spells = await response.json();
      
      const container = document.getElementById('available-spells');
      container.innerHTML = spells.map(spell => `
        <div class="available-item">
          <h4>${spell.name}</h4>
          <p>${spell.description}</p>
          <div class="purchase-section">
            <span class="item-cost">${spell.cost} points</span>
            <button class="purchase-btn" 
                    onclick="purchaseSpell(${spell.spell_id}, ${spell.cost})"
                    ${userData.points < spell.cost ? 'disabled' : ''}>
              ${userData.points < spell.cost ? 'Not enough points' : 'Purchase'}
            </button>
          </div>
        </div>
      `).join('');
      
      document.getElementById('spells-modal').hidden = false;
    } catch (error) {
      console.error('Error loading spells:', error);
    }
  };

  window.showAvailableHouses = async function() {
    try {
      const response = await fetch('/api/houses');
      const houses = await response.json();
      
      const container = document.getElementById('available-houses');
      container.innerHTML = houses.map(house => `
        <div class="available-item">
          <h4>${house.name}</h4>
          <p>${house.description}</p>
          <div class="purchase-section">
            <span class="item-cost">${house.cost} points</span>
            <button class="purchase-btn" 
                    onclick="joinHouse(${house.house_id}, ${house.cost})"
                    ${userData.points < house.cost ? 'disabled' : ''}>
              ${userData.points < house.cost ? 'Not enough points' : 'Join'}
            </button>
          </div>
        </div>
      `).join('');
      
      document.getElementById('houses-modal').hidden = false;
    } catch (error) {
      console.error('Error loading houses:', error);
    }
  };

  window.purchaseSpell = async function(spellId, cost) {
    try {
      const response = await makeAuthenticatedRequest(`/api/users/${userData.user_id}/spells`, {
        method: 'POST',
        body: JSON.stringify({ spell_id: spellId })
      });

      if (response.ok) {
        // Update points
        userData.points -= cost;
        localStorage.setItem('userData', JSON.stringify(userData));
        document.getElementById('user-points').textContent = userData.points;
        
        alert('Spell purchased successfully!');
        hideSpellsModal();
        loadProfile(); // Reload to show new spell
      } else {
        const error = await response.json();
        alert(error.message || 'Error purchasing spell');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error purchasing spell');
    }
  };

  window.joinHouse = async function(houseId, cost) {
    try {
      const response = await makeAuthenticatedRequest(`/api/users/${userData.user_id}/houses`, {
        method: 'POST',
        body: JSON.stringify({ house_id: houseId })
      });

      if (response.ok) {
        // Update points
        userData.points -= cost;
        localStorage.setItem('userData', JSON.stringify(userData));
        document.getElementById('user-points').textContent = userData.points;
        
        alert('Successfully joined house!');
        hideHousesModal();
        loadProfile(); // Reload to show new house
      } else {
        const error = await response.json();
        alert(error.message || 'Error joining house');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error joining house');
    }
  };

  function hideSpellsModal() {
    const modal = document.getElementById('spells-modal');
    if (modal) {
      modal.hidden = true;
    }
  }

  function hideHousesModal() {
    const modal = document.getElementById('houses-modal');
    if (modal) {
      modal.hidden = true;
    }
  }

  // Ensure modals are hidden on page load
  const spellsModal = document.getElementById('spells-modal');
  const housesModal = document.getElementById('houses-modal');
  if (spellsModal) spellsModal.hidden = true;
  if (housesModal) housesModal.hidden = true;

  // Close modals when clicking outside
  if (spellsModal) {
    spellsModal.addEventListener('click', (e) => {
      if (e.target.id === 'spells-modal') {
        hideSpellsModal();
      }
    });
  }

  if (housesModal) {
    housesModal.addEventListener('click', (e) => {
      if (e.target.id === 'houses-modal') {
        hideHousesModal();
      }
    });
  }

  // Close modals with ESC key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (spellsModal && !spellsModal.hidden) {
        hideSpellsModal();
      } else if (housesModal && !housesModal.hidden) {
        hideHousesModal();
      }
    }
  });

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