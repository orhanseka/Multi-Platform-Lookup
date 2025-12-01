const platforms = [
  {
    name: 'GitHub',
    searchHint: 'Code hosting and developer profile',
    build: username => `https://github.com/${username}`
  },
  {
    name: 'Twitter',
    searchHint: 'Short-form posts and follower network',
    build: username => `https://twitter.com/${username}`
  },
  {
    name: 'Instagram',
    searchHint: 'Visual content sharing',
    build: username => `https://instagram.com/${username}`
  },
  {
    name: 'LinkedIn',
    searchHint: 'Career-oriented professional profile',
    build: username => `https://www.linkedin.com/in/${username}`
  },
  {
    name: 'YouTube',
    searchHint: 'Channel or creator page',
    build: username => `https://www.youtube.com/${username}`
  },
  {
    name: 'TikTok',
    searchHint: 'Short video creator channel',
    build: username => `https://www.tiktok.com/@${username}`
  },
  {
    name: 'Stack Overflow',
    searchHint: 'Developer Q&A profile',
    build: username => `https://stackoverflow.com/users/${username}`
  },
  {
    name: 'Reddit',
    searchHint: 'Community engagement profile',
    build: username => `https://www.reddit.com/user/${username}`
  }
];

const statusLabels = {
  checking: 'Checking…',
  found: 'Status: Active',
  missing: 'Status: Inactive',
  unknown: 'Status: Unknown'
};

const form = document.getElementById('lookup-form');
const usernameInput = document.getElementById('username');
const resultsContainer = document.getElementById('results');

const PROXY_BASE = 'https://r.jina.ai/';

function proxyize(url) {
  const trimmed = url.trim();
  const match = trimmed.match(/^(https?:)\/\//i);
  if (!match) {
    return `${PROXY_BASE}http://${trimmed}`;
  }
  const [, scheme] = match;
  const rest = trimmed.slice(match[0].length);
  return `${PROXY_BASE}${scheme}//${rest}`;
}

const platformSignatures = {
  GitHub: [/page not found/i, /404/],
  Twitter: [/sayfa bulunamadı/i, /404/i],
  Instagram: [/üzgünüz, bu bağlantı geçerli değil/i, /404/],
  LinkedIn: [/sayfa bulunamadı/i, /404/],
  YouTube: [/səhifə mövcud değil/i, /404/],
  TikTok: [/sayfa bulunamadı/i, /404/],
  'Stack Overflow': [/page not found/i, /404/],
  Reddit: [/page not found/i, /404/]
};

async function checkPlatformStatus(url, platform) {
  const proxied = proxyize(url);
  try {
    const response = await fetch(proxied, { method: 'GET', cache: 'no-store' });
    const text = await response.text();
    if (response.status === 404) {
      return 'missing';
    }
    const signatures = platformSignatures[platform.name] || [];
    const lower = text.toLowerCase();
    const matchesSignature = signatures.some(pattern => {
      if (pattern instanceof RegExp) {
        return pattern.test(lower);
      }
      return lower.includes(pattern.toLowerCase());
    });
    if (matchesSignature) {
      return 'missing';
    }
    if (response.ok) {
      return 'found';
    }
    return 'unknown';
  } catch (error) {
    return 'unknown';
  }
}

function updateStatus(state, dot, text) {
  dot.className = 'status-dot';
  if (state === 'found') {
    dot.classList.add('status-success');
  } else if (state === 'missing') {
    dot.classList.add('status-missing');
  } else {
    dot.classList.add('status-unknown');
  }
  text.textContent = statusLabels[state] || statusLabels.unknown;
}

function prepCard(platform, link) {
  const card = document.createElement('article');
  card.className = 'platform-card';

  const statusRow = document.createElement('div');
  statusRow.className = 'status-row';

  const statusDot = document.createElement('span');
  statusDot.className = 'status-dot status-checking';

  const statusText = document.createElement('span');
  statusText.textContent = statusLabels.checking;

  statusRow.append(statusDot, statusText);
  card.append(statusRow);

  const title = document.createElement('strong');
  title.textContent = platform.name;
  card.append(title);

  const linkButton = document.createElement('a');
  linkButton.href = link;
  linkButton.target = '_blank';
  linkButton.rel = 'noopener';
  linkButton.textContent = `Open ${platform.name}`;
  card.append(linkButton);

  return { card, statusDot, statusText };
}

function renderResults(rawUsername) {
  const username = rawUsername.trim();
  if (!username) {
    resultsContainer.innerHTML = '<p>Please enter a username to build the cards.</p>';
    return;
  }

  const encoded = encodeURIComponent(username);
  resultsContainer.innerHTML = '';

  platforms.forEach(platform => {
    const link = platform.build(encoded);
    const { card, statusDot, statusText } = prepCard(platform, link);
    resultsContainer.appendChild(card);

    checkPlatformStatus(link, platform).then(state => {
      updateStatus(state, statusDot, statusText);
    });
  });
}

form.addEventListener('submit', event => {
  event.preventDefault();
  renderResults(usernameInput.value);
});

usernameInput.addEventListener('input', () => {
  renderResults(usernameInput.value);
});

renderResults('');
