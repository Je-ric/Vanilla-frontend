const sidebar = document.querySelector('#sidebar');
const menuToggle = document.querySelector('#menu-toggle');
const search = document.querySelector('#topic-search');
const searchStatus = document.querySelector('#search-status');
const groups = [...document.querySelectorAll('.topic-group')];
const overviewLink = document.querySelector('.overview-link');
const overview = document.querySelector('#overview');
const viewer = document.querySelector('#viewer');
const topicTitle = document.querySelector('#topic-title');
const topicCategory = document.querySelector('#topic-category');
const standaloneLink = document.querySelector('#standalone-link');
const navigationStatus = document.querySelector('#navigation-status');
const routeMessage = document.querySelector('#route-message');
const mobileLayout = window.matchMedia('(max-width: 800px)');

// The sidebar is the topic catalog. Keep file paths and labels in one place.
const topics = [...document.querySelectorAll('[data-topic]')].map((link) => {
  const group = link.closest('.topic-group');
  return {
    id: link.dataset.topic,
    file: link.getAttribute('href'),
    title: link.textContent.trim(),
    description: link.dataset.description,
    category: group.querySelector('h2').textContent.trim(),
    keywords: link.dataset.keywords,
    link,
    group,
  };
});
const topicById = new Map(topics.map((topic) => [topic.id, topic]));
let selectedId = null;

function setMenuOpen(isOpen, returnFocus = false) {
  sidebar.classList.toggle('is-open', isOpen);
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  if (!isOpen && returnFocus) menuToggle.focus();
}

function renderTopic() {
  const requestedId = window.location.hash.slice(1) || 'overview';
  const topic = topicById.get(requestedId);
  const currentId = topic ? topic.id : 'overview';
  const menuWasOpen = sidebar.classList.contains('is-open');

  topics.forEach(({ id, link }) => {
    if (id === currentId) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (currentId === 'overview') overviewLink.setAttribute('aria-current', 'page');
  else overviewLink.removeAttribute('aria-current');

  topicTitle.textContent = topic?.title || 'Overview';
  topicCategory.textContent = topic?.category || 'Frontend reference';
  document.title = `${topic?.title || 'Overview'} | Cheatsheets`;
  standaloneLink.hidden = !topic;
  if (topic) standaloneLink.setAttribute('href', topic.file);
  else standaloneLink.removeAttribute('href');

  overview.hidden = Boolean(topic);
  viewer.hidden = !topic;
  routeMessage.hidden = Boolean(topic) || requestedId === 'overview';
  routeMessage.textContent = routeMessage.hidden ? '' : 'This topic was not found. Choose a cheatsheet below or from the topic list.';

  if (currentId !== selectedId) {
    // Replacing the frame keeps demo navigation out of the hub's Back history.
    viewer.replaceChildren();
    if (topic) {
      const frame = document.createElement('iframe');
      frame.title = `${topic.title} cheatsheet`;
      frame.src = topic.file;
      viewer.append(frame);
    }
    selectedId = currentId;
    navigationStatus.textContent = topic ? `${topic.title} selected.` : 'Cheatsheet overview selected.';
  }

  setMenuOpen(false);
  if (menuWasOpen && mobileLayout.matches) topicTitle.focus();
}

function filterTopics() {
  const query = search.value.trim().toLowerCase();
  let matches = 0;
  topics.forEach((topic) => {
    const searchableText = `${topic.title} ${topic.category} ${topic.description} ${topic.keywords}`.toLowerCase();
    const isMatch = query.split(/\s+/).every((term) => searchableText.includes(term));
    topic.link.closest('li').hidden = !isMatch;
    if (isMatch) matches++;
  });
  groups.forEach((group) => {
    group.hidden = [...group.querySelectorAll('li')].every((item) => item.hidden);
  });
  document.querySelector('#no-results').hidden = matches > 0;
  searchStatus.textContent = query
    ? `${matches} of ${topics.length} topics match`
    : `${topics.length} cheatsheets`;
}

// Hash links support bookmarks and native browser Back/Forward navigation.
topics.forEach((topic) => topic.link.setAttribute('href', `#${topic.id}`));
const directory = document.querySelector('#topic-directory');
groups.forEach((group) => {
  const section = document.createElement('section');
  const heading = document.createElement('h3');
  heading.textContent = group.querySelector('h2').textContent;
  const list = document.createElement('ul');
  topics.filter((topic) => topic.group === group).forEach((topic) => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = `#${topic.id}`;
    link.textContent = topic.title;
    const description = document.createElement('p');
    description.textContent = topic.description;
    item.append(link, description);
    list.append(item);
  });
  section.append(heading, list);
  directory.append(section);
});

menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  setMenuOpen(!isOpen);
  if (!isOpen) search.focus();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && mobileLayout.matches && sidebar.classList.contains('is-open')) {
    setMenuOpen(false, true);
  }
});
sidebar.addEventListener('click', (event) => {
  const link = event.target.closest('a.topic-link');
  if (link && link.getAttribute('href') === window.location.hash) {
    // Selecting the current topic does not emit hashchange.
    const menuWasOpen = sidebar.classList.contains('is-open');
    setMenuOpen(false);
    if (menuWasOpen && mobileLayout.matches) topicTitle.focus();
  }
});
mobileLayout.addEventListener('change', () => {
  if (mobileLayout.matches && sidebar.contains(document.activeElement)) menuToggle.focus();
  setMenuOpen(false);
});
search.addEventListener('input', filterTopics);
window.addEventListener('hashchange', renderTopic);
document.querySelector('.skip-link').addEventListener('click', (event) => {
  event.preventDefault();
  document.querySelector('#workspace').focus();
});

search.disabled = false;
document.documentElement.classList.add('js');
renderTopic();
