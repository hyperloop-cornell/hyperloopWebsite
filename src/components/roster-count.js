// <x-roster-count group="members" label="members"/> -> "37 members"
export default ({ group, label }, _slot, { data }) =>
  [String(data.roster[group].length).padStart(2, "0"), label].filter(Boolean).join(" ");
