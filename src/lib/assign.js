// "Notified Giorgi and Tatia" — the database notifies every person newly added to a task's assignees
// (except the person who did it); this tells the one who did it who was reached.
export function assignmentNote(before = [], after = [], { maps, meId }) {
  const added = (after || []).filter((id) => !(before || []).includes(id) && id !== meId)
  const names = added.map((id) => maps.employees.get(String(id))).filter(Boolean).map((n) => n.split(' ')[0])
  if (!names.length) return null
  const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0]
  return `Notified ${list}`
}
