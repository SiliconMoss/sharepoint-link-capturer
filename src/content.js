// Function to check if URL is the final destination (stream.aspx)
function isDestinationPage(url) {
    return url.includes('/_layouts/15/stream.aspx') ||
        url.includes('/_layouts/15/') ||
        (url.includes('/personal/') && !url.includes('/:v:/g/'));
}

// Function to create the UI (reused and adapted from userscript)
function createNotificationUI(shareLink) {
    if (document.getElementById('sharepoint-capturer-notification')) return;

    const container = document.createElement('div');
    container.id = 'sharepoint-capturer-notification';
    container.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #10b981 0%, #059669 100%);
        color: white;
        padding: 20px;
        border-radius: 12px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        z-index: 2147483647; /* Max z-index */
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        max-width: 500px;
        animation: slideIn 0.3s ease-out;
    `;

    const title = document.createElement('div');
    title.style.cssText = `
        font-size: 16px;
        font-weight: 600;
        margin-bottom: 12px;
        display: flex;
        align-items: center;
        justify-content: space-between;
    `;
    title.innerHTML = `
        <span>📎 Share Link Recovered!</span>
        <button id="close-capturer-notification" style="
            background: rgba(255,255,255,0.2);
            border: none;
            color: white;
            width: 24px;
            height: 24px;
            border-radius: 50%;
            cursor: pointer;
            font-size: 16px;
            line-height: 1;
        ">×</button>
    `;

    const linkContainer = document.createElement('div');
    linkContainer.style.cssText = `
        background: rgba(255, 255, 255, 0.15);
        padding: 12px;
        border-radius: 8px;
        margin-bottom: 12px;
        word-break: break-all;
        font-size: 13px;
        line-height: 1.5;
        user-select: all;
    `;
    linkContainer.textContent = shareLink;

    const copyButton = document.createElement('button');
    copyButton.textContent = '📋 Copy Link';
    copyButton.style.cssText = `
        width: 100%;
        background: rgba(255, 255, 255, 0.9);
        color: #059669;
        border: none;
        padding: 10px 16px;
        border-radius: 6px;
        cursor: pointer;
        font-weight: 600;
        font-size: 14px;
    `;
    copyButton.onclick = () => {
        navigator.clipboard.writeText(shareLink).then(() => {
            copyButton.textContent = '✓ Copied!';
            setTimeout(() => { copyButton.textContent = '📋 Copy Link'; }, 2000);
        });
    };

    container.appendChild(title);
    container.appendChild(linkContainer);
    container.appendChild(copyButton);

    // Close action
    title.querySelector('#close-capturer-notification').onclick = () => {
        container.remove();
    };

    document.body.appendChild(container);

    // Auto-hide
    setTimeout(() => {
        if (container.parentNode) container.remove();
    }, 30000);
}

// Main logic
function checkForCapturedLink() {
    const currentUrl = window.location.href;

    // Only run on potential destination pages
    if (!isDestinationPage(currentUrl)) return;

    // Check exact match first
    chrome.storage.local.get([currentUrl], (result) => {
        if (result[currentUrl]) {
            console.log('Found exact match!');
            createNotificationUI(result[currentUrl]);
            // Optional: Clear it? chrome.storage.local.remove(currentUrl);
        } else {
            // Check "latest" fallback basically
            chrome.storage.local.get(['latest_target_url', 'latest_share_link'], (fallback) => {
                if (fallback.latest_target_url && currentUrl.includes(fallback.latest_target_url.split('?')[0])) {
                    // If the base path allows us to fuzzy match (e.g. query params changed slightly)
                    console.log('Fuzzy match on latest redirect!');
                    createNotificationUI(fallback.latest_share_link);
                    // Clear to prevent showing it on every subsequent page load
                    chrome.storage.local.remove(['latest_target_url', 'latest_share_link']);
                }
            });
        }
    });
}

// Run immediately and on updates
checkForCapturedLink();
// Also listen for potential push state changes if SPA
let lastUrl = location.href;
new MutationObserver(() => {
    const url = location.href;
    if (url !== lastUrl) {
        lastUrl = url;
        checkForCapturedLink();
    }
}).observe(document, { subtree: true, childList: true });
