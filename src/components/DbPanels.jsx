import { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import { morph, clicked } from '../lib/morph'
import RecordDrawer from './RecordDrawer'
import TaskBrief from './TaskBrief'
import NewRecordModal from './NewRecordModal'

/**
 * The two half-page panels of a database page: a record on the left half, "New …" on the right half.
 * They live here, not in DatabasePage, so opening or closing one re-renders only the panels and never the board or the table behind them.
 * DatabasePage talks to it through a ref: panels.current.open(id) and panels.current.create(preset).
 */
const DbPanels = forwardRef(function DbPanels({ entity, rows }, ref) {
  const [openId, setOpenId] = useState(null)
  const [creating, setCreating] = useState(null)      // null | { preset }
  const openRef = useRef(null); openRef.current = openId
  const panelSel = entity === 'tasks' ? '.brief-pane' : '.record-pane'
  const cardOf = (id) => document.querySelector(`[data-row-id="${id}"]`)

  const open = (id) => {
    if (openRef.current && openRef.current !== id) return morph(() => setOpenId(id), { kind: 'swap' })
    morph(() => setOpenId(id), { from: cardOf(id), dest: panelSel })
  }
  const close = () => { const id = openRef.current; morph(() => setOpenId(null), { from: panelSel, dest: `[data-row-id="${id}"]` }) }
  const create = (preset) => morph(() => setCreating({ preset }), { from: clicked('button') || '[data-morph="new"]', dest: '.create-pane' })
  const closeCreate = () => morph(() => setCreating(null), { from: '.create-pane', dest: '[data-morph="new"]' })
  const afterCreate = (r) => morph(() => { setCreating(null); setOpenId(r.id) }, { from: '.create-pane', dest: panelSel })

  useImperativeHandle(ref, () => ({ open, create }), [entity]) // eslint-disable-line react-hooks/exhaustive-deps

  const openRow = openId ? rows.find((r) => r.id === openId) : null
  return (
    <>
      {(openRow || creating) && <div className="panel-dim" />}
      {openRow && entity === 'tasks' && (
        <aside className="brief-pane" aria-label="Task brief"><TaskBrief key={openRow.id} row={openRow} onClose={close} /></aside>)}
      {openRow && entity !== 'tasks' && <RecordDrawer inline entity={entity} row={openRow} onClose={close} />}
      {creating && <NewRecordModal entity={entity} preset={creating.preset} onClose={closeCreate} onCreated={afterCreate} />}
    </>
  )
})
export default DbPanels
