// Fetch all tab groups and populate the dropdown with actual group names
async function populateTabGroups() {
    const tabs = await chrome.tabs.query({});
    const groupIds = new Set();

    // Collect all unique tab group IDs (excluding -1 which means ungrouped)
    tabs.forEach(tab => {
        if (tab.groupId !== -1) {
            groupIds.add(tab.groupId);
        }
    });

    const select = document.getElementById('tabGroupSelect');
    select.innerHTML = ''; // Clear previous options

    // Fetch group info via chrome.tabGroups API
    for (const groupId of groupIds) {
        try {
            const group = await chrome.tabGroups.get(groupId);
            const option = document.createElement('option');
            option.value = groupId;
            // Use the actual group title if available, fallback to Group ID
            option.textContent = group.title ? `${group.title}` : `ID: ${groupId}`;
            select.appendChild(option);
        } catch (err) {
            console.error(`Failed to get tab group info for groupId ${groupId}`, err);
            notify(`Failed to get tab group info for groupId ${groupId}`, 'error');
        }
    }
}

// Fetch URLs from the selected group and display them as hyperlinks
async function loadUrls() {
    const select = document.getElementById('tabGroupSelect');
    const groupId = parseInt(select.value);
    const tabs = await chrome.tabs.query({});
    const urlList = document.getElementById('urlList');
    urlList.innerHTML = ''; // Clear previous results

    tabs.filter(tab => tab.groupId === groupId).forEach(tab => {
        const li = document.createElement('li');
        const link = document.createElement('a');
        link.href = tab.url;
        link.textContent = tab.title || tab.url; // Display tab title if available, fallback to URL
        link.target = '_blank'; // Open in new tab
        li.appendChild(link);
        urlList.appendChild(li);
    });
}

// Function to copy links to clipboard
function copyLinks(selector, message) {
    const links = document.querySelectorAll(selector);
    if (links.length === 0) {
        notify('No links found to copy.', 'error');
        return;
    }
    // Collect href attributes
    const hrefs = Array.from(links).map(a => a.href).join('\n');

    // Copy to clipboard
    navigator.clipboard.writeText(hrefs).then(() => {
        notify(message, 'success');
    }).catch(err => {
        console.error('Failed to copy links: ', err);
    });
}

function notify(message, type) {
    const notifyBox = document.getElementById('message');
    notifyBox.textContent = message;
    notifyBox.classList.add(type);
    setTimeout(() => {
        const notifyBox = document.getElementById('message');
        notifyBox.textContent = '';
        notifyBox.classList.remove('success', 'error');
    }, 3000);
}

// Event listeners for buttons
document.getElementById('copyLinks').addEventListener('click', () => {
    copyLinks('#urlList a', 'All links copied to clipboard!');
});

// Event listeners
document.addEventListener('DOMContentLoaded', populateTabGroups);
document.getElementById('loadUrls').addEventListener('click', loadUrls);