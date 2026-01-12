// Pattern for the short share links we want to capture
const SHARE_LINK_PATTERN = /sharepoint\.com\/:\w:\/g\/personal\//;

// Listen for redirects
chrome.webRequest.onBeforeRedirect.addListener(
    function (details) {
        if (SHARE_LINK_PATTERN.test(details.url)) {
            console.log('Intercepted Share Link Redirect!');
            console.log('Original:', details.url);
            console.log('Target:', details.redirectUrl);

            // Store the mapping: Target -> Original
            // We use the full target URL as the key so the content script can find it
            const storageItem = {};
            storageItem[details.redirectUrl] = details.url;

            // Also store a "latest" key just in case URL parameters change slightly
            storageItem['latest_share_link'] = details.url;
            storageItem['latest_target_url'] = details.redirectUrl;

            chrome.storage.local.set(storageItem, () => {
                console.log('Saved redirect mapping to storage');
            });
        }
    },
    {
        urls: ["https://*.sharepoint.com/*"]
    }
);
