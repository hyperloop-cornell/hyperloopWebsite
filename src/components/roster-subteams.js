// One block of member cards per subteam, in the order they first appear in members.json. as="legend" renders the jump links instead.
const pad = n => String(n).padStart(2, "0");
const anchor = name => `team-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

export default ({ as }, _slot, { data: { roster } }) => {
  const counts = new Map();
  for (const { name, subteam } of roster.members) {
    if (!subteam) throw new Error(`members.json: ${name} has no subteam`);
    counts.set(subteam, (counts.get(subteam) ?? 0) + 1);
  }
  return [...counts].map(([name, count]) => as === "legend"
    ? `<a class="lg-item lg-sub" href="#${anchor(name)}">${name}<span class="lg-count" aria-hidden="true">${pad(count)}</span></a>`
    : `
<div id="${anchor(name)}" class="roster-anchor" tabindex="-1">
  <div class="flex items-center gap-4 mb-6">
    <span class="font-label-caps text-label-caps text-primary uppercase tracking-[0.15em]">${name}</span>
    <div class="h-px bg-outline-variant flex-grow opacity-40"></div>
    <span class="font-mono text-xs text-on-surface-variant opacity-40">${pad(count)} members</span>
  </div>
  <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5" style="gap:0.35rem"><x-roster group="members" subteam="${name}"/></div>
</div>`).join("");
};
