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

  let userSpells = [];
  let userHouses = [];
  let currentPurchase = null;

  // Load shop data
  async function loadShopData() {
    try {
      // Load user's current spells and houses
      const [spellsResponse, housesResponse, userSpellsResponse, userHousesResponse] = await Promise.all([
        fetch('/api/spells'),
        fetch('/api/houses'),
        makeAuthenticatedRequest(`/api/users/${userData.user_id}/spells`),
        makeAuthenticatedRequest(`/api/users/${userData.user_id}/houses`)
      ]);

      const [allSpells, allHouses] = await Promise.all([
        spellsResponse.json(),
        housesResponse.json()
      ]);

      if (userSpellsResponse.ok) {
        userSpells = await userSpellsResponse.json();
      }

      if (userHousesResponse.ok) {
        userHouses = await userHousesResponse.json();
      }

      displaySpells(allSpells);
      displayHouses(allHouses);

    } catch (error) {
      console.error('Error loading shop data:', error);
    }
  }

  function displaySpells(spells) {
    const container = document.getElementById('spells-grid');
    
    if (!spells || spells.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>No Spells Available</h3>
          <p>Check back later for new magical spells!</p>
        </div>
      `;
      return;
    }

    container.innerHTML = spells.map(spell => {
      const isOwned = userSpells.some(userSpell => userSpell.spell_id === spell.spell_id);
      const canAfford = userData.points >= spell.cost;
      
      return `
        <div class="item-card spell ${isOwned ? 'owned' : ''}">
          <div class="item-icon">✨</div>
          <div class="item-header">
            <h3 class="item-title">${spell.name}</h3>
            <div class="item-cost">${spell.cost} pts</div>
          </div>
          <p class="item-description">${spell.description}</p>
          <div class="item-actions">
            <button class="purchase-btn" 
                    onclick="showPurchaseModal('spell', ${spell.spell_id}, '${spell.name}', ${spell.cost})"
                    ${isOwned || !canAfford ? 'disabled' : ''}>
              ${isOwned ? 'Already Owned' : !canAfford ? 'Not Enough Points' : 'Purchase Spell'}
            </button>
            <button class="preview-btn" onclick="previewSpell(${spell.spell_id})">
              Preview
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  function displayHouses(houses) {
    const container = document.getElementById('houses-grid');
    
    if (!houses || houses.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>No Houses Available</h3>
          <p>Check back later for new magical houses!</p>
        </div>
      `;
      return;
    }

    container.innerHTML = houses.map(house => {
      const isMember = userHouses.some(userHouse => userHouse.house_id === house.house_id);
      const canAfford = userData.points >= house.cost;
      
      return `
        <div class="item-card house ${isMember ? 'owned' : ''}">
          <div class="item-icon">🏰</div>
          <div class="item-header">
            <h3 class="item-title">${house.name}</h3>
            <div class="item-cost">${house.cost} pts</div>
          </div>
          <p class="item-description">${house.description}</p>
          <div class="item-actions">
            <button class="purchase-btn" 
                    onclick="showPurchaseModal('house', ${house.house_id}, '${house.name}', ${house.cost})"
                    ${isMember || !canAfford ? 'disabled' : ''}>
              ${isMember ? 'Already Member' : !canAfford ? 'Not Enough Points' : 'Join House'}
            </button>
            <button class="preview-btn" onclick="previewHouse(${house.house_id})">
              Learn More
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  // Category switching
  document.querySelectorAll('.category-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const category = btn.dataset.category;
      
      // Update active button
      document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      // Show/hide sections
      document.querySelectorAll('.shop-section').forEach(section => {
        section.classList.remove('active');
      });
      document.getElementById(`${category}-section`).classList.add('active');
    });
  });

  // Global functions
  window.showPurchaseModal = function(type, id, name, cost) {
    currentPurchase = { type, id, name, cost };
    
    const modal = document.getElementById('purchase-modal');
    const title = document.getElementById('modal-title');
    const details = document.getElementById('purchase-details');
    
    title.textContent = `${type === 'spell' ? 'Purchase Spell' : 'Join House'}`;
    
    details.innerHTML = `
      <div class="purchase-item">
        <span class="purchase-item-name">${type === 'spell' ? 'Spell' : 'House'}: ${name}</span>
        <span class="purchase-item-cost">${cost} points</span>
      </div>
      <div class="purchase-item">
        <span class="purchase-item-name">Your Current Points:</span>
        <span class="purchase-item-cost">${userData.points} points</span>
      </div>
      <div class="purchase-item">
        <span class="purchase-item-name">Points After Purchase:</span>
        <span class="purchase-item-cost">${userData.points - cost} points</span>
      </div>
    `;
    
    modal.hidden = false;
  };

  window.hidePurchaseModal = function() {
    const modal = document.getElementById('purchase-modal');
    modal.hidden = true;
    currentPurchase = null;
  };

  window.previewSpell = function(spellId) {
    alert(`Spell Preview #${spellId}\n\nThis feature will show:\n• Spell animation preview\n• Detailed abilities\n• Usage examples\n• Magical effects`);
  };

  window.previewHouse = function(houseId) {
    alert(`House Information #${houseId}\n\nThis feature will show:\n• House history and traditions\n• Member benefits\n• House colors and symbols\n• Notable alumni`);
  };

  // Purchase confirmation
  document.getElementById('confirm-purchase-btn').addEventListener('click', async () => {
    if (!currentPurchase) return;
    
    try {
      const endpoint = currentPurchase.type === 'spell' 
        ? `/api/users/${userData.user_id}/spells`
        : `/api/users/${userData.user_id}/houses`;
      
      const body = currentPurchase.type === 'spell'
        ? { spell_id: currentPurchase.id }
        : { house_id: currentPurchase.id };

      const response = await makeAuthenticatedRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(body)
      });

      if (response.ok) {
        // Update points
        userData.points -= currentPurchase.cost;
        localStorage.setItem('userData', JSON.stringify(userData));
        document.getElementById('user-points').textContent = userData.points;
        
        // Show success message
        showSuccessMessage(`${currentPurchase.type === 'spell' ? 'Spell purchased' : 'House joined'} successfully!`);
        
        // Hide modal and reload data
        window.hidePurchaseModal();
        loadShopData();
        
      } else {
        const error = await response.json();
        alert(error.message || `Error ${currentPurchase.type === 'spell' ? 'purchasing spell' : 'joining house'}`);
      }
    } catch (error) {
      console.error('Error:', error);
      alert(`Error ${currentPurchase.type === 'spell' ? 'purchasing spell' : 'joining house'}`);
    }
  });

  function showSuccessMessage(message) {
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

  // Modal event handlers
  const modal = document.getElementById('purchase-modal');
  if (modal) {
    modal.hidden = true;
    
    modal.addEventListener('click', (e) => {
      if (e.target.id === 'purchase-modal') {
        window.hidePurchaseModal();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const modal = document.getElementById('purchase-modal');
      if (modal && !modal.hidden) {
        window.hidePurchaseModal();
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

  // Load shop data on page load
  loadShopData();
});