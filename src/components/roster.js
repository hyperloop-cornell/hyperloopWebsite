// <x-roster group="members" subteam="Power"/>: cards for one group in src/data/members.json
const KINDS = {
  teamLeads: { cls: "person-lead", tag: "h3", sizes: "403px" },
  subteamLeads: { cls: "person-sublead", tag: "h3", sizes: "310px" },
  members: { cls: "person-member", tag: "h4", sizes: "271px" },
  faculty: { cls: "person-faculty", tag: "h3", sizes: "285px" },
};

const LINKEDIN = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M6.94 6.5A1.94 1.94 0 1 1 3.06 6.5a1.94 1.94 0 0 1 3.88 0ZM3.5 9.75h3V20h-3Zm5.26 0h2.88v1.42h.04c.4-.77 1.39-1.58 2.86-1.58 3.06 0 3.62 2.02 3.62 4.66V20h-3v-5.24c0-1.25-.02-2.86-1.74-2.86-1.73 0-1.99 1.35-1.99 2.77V20h-3V9.75Z"/></svg>`;

const initials = name => name.split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();

const photo = (person, sizes) => person.photo
  ? `<x-img src="team/${person.photo}" alt="${person.name}" sizes="${sizes}" class="person-photo"/>`
  : `<svg class="person-photo" viewBox="0 0 400 500" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><text x="50%" y="58%" text-anchor="middle" fill="#fff" font-size="150" font-family="Arial, Helvetica, sans-serif" font-weight="700">${initials(person.name)}</text></svg>`;

const linkedin = person => person.linkedin
  ? `<a class="person-link" href="${person.linkedin}" target="_blank" rel="noopener noreferrer" aria-label="${person.name} LinkedIn profile">${LINKEDIN}</a>`
  : `<span class="person-link is-disabled" aria-hidden="true">${LINKEDIN}</span>`;

export default ({ group, subteam }, _slot, { data: { roster } }) => {
  const { cls, tag, sizes } = KINDS[group];
  return roster[group]
    .filter(person => !subteam || person.subteam === subteam)
    .map(person => `
<div class="person ${cls}">
  ${photo(person, sizes)}
  <div class="person-shade"></div>
  <div class="person-panel">
    <div class="person-text"><span class="person-role">${person.role ?? person.subteam}</span><${tag} class="person-name">${person.name}</${tag}></div>
    ${linkedin(person)}
  </div>
</div>`).join("");
};
