// <x-member-count subteams="Power,ECC"/>: members plus subteam leads
export default ({ subteams }, _slot, { data: { roster } }) => {
  const names = subteams.split(",");
  return String([...roster.members, ...roster.subteamLeads].filter(p => names.includes(p.subteam)).length);
};
