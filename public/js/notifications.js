// Reusable notification system
function showNotification(message, type = 'success') {
  const notification = document.createElement('div');
  
  // Set colors based on type
  let backgroundColor, textColor;
  switch (type) {
    case 'success':
      backgroundColor = '#059669';
      textColor = 'white';
      break;
    case 'error':
      backgroundColor = '#dc2626';
      textColor = 'white';
      break;
    case 'warning':
      backgroundColor = '#d97706';
      textColor = 'white';
      break;
    case 'info':
      backgroundColor = '#2563eb';
      textColor = 'white';
      break;
    default:
      backgroundColor = '#059669';
      textColor = 'white';
  }
  
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${backgroundColor};
    color: ${textColor};
    padding: 1rem 2.5rem 1rem 1rem;
    border-radius: 8px;
    font-weight: 600;
    z-index: 10000;
    animation: slideIn 0.3s ease;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    max-width: 350px;
    min-width: 250px;
    font-family: 'Crimson Text', Georgia, serif;
    line-height: 1.4;
  `;
  
  notification.innerHTML = `
    <span>${message}</span>
    <button onclick="this.parentElement.remove()" style="
      position: absolute;
      top: 8px;
      right: 8px;
      background: none;
      border: none;
      color: ${textColor};
      font-size: 18px;
      cursor: pointer;
      padding: 4px;
      line-height: 1;
      opacity: 0.8;
      border-radius: 3px;
      width: 20px;
      height: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
    " onmouseover="this.style.opacity='1'; this.style.background='rgba(255,255,255,0.2)'" 
       onmouseout="this.style.opacity='0.8'; this.style.background='none'"
       title="Close notification">×</button>
  `;
  
  document.body.appendChild(notification);
  
  // Auto-remove after 5 seconds
  const autoRemoveTimeout = setTimeout(() => {
    if (notification.parentElement) {
      notification.style.animation = 'slideOut 0.3s ease';
      setTimeout(() => {
        if (notification.parentElement) {
          notification.remove();
        }
      }, 300);
    }
  }, 5000);
  
  // Clear timeout if manually closed
  notification.querySelector('button').addEventListener('click', () => {
    clearTimeout(autoRemoveTimeout);
  });
}

// Convenience functions
function showSuccess(message) {
  showNotification(message, 'success');
}

function showError(message) {
  showNotification(message, 'error');
}

function showWarning(message) {
  showNotification(message, 'warning');
}

function showInfo(message) {
  showNotification(message, 'info');
}