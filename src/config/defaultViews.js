// Default saved views (tabs) per page. Property keys come from src/lib/properties.js.
// "__me__" in a filter means "whoever is selected in Viewing as / the signed-in person".
const AND = (...rules) => ({ op: 'and', rules })
const rule = (prop, op, value) => (value === undefined ? { prop, op } : { prop, op, value })
const OR = (...rules) => ({ op: 'or', rules })

export const DEFAULT_VIEWS = {
  tasks: [
    { name: 'Board', config: {
        layout: 'board', groupBy: 'stage', filter: AND(), sort: [],
        cardProps: ['priority', 'client_id', 'assigned_to', 'internal_deadline', 'deadline'] } },
    { name: 'My Tasks', config: {
        layout: 'table',
        // mine = assigned to me OR created by me (even when I never assigned it to myself)
        filter: AND({ group: OR(rule('assigned_to', 'contains', '__me__'), rule('created_by', 'is', '__me__')) }),
        sort: [{ prop: 'internal_deadline', dir: 'asc' }],
        columns: ['title', 'stage', 'priority', 'client_id', 'campaign_id', 'internal_deadline', 'deadline'] } },
    { name: 'All Tasks', config: {
        layout: 'table', filter: AND(), sort: [{ prop: 'priority', dir: 'asc' }] } },
    { name: 'Overdue', config: {
        layout: 'table',
        filter: AND({ group: OR(rule('internal_deadline', 'overdue'), rule('deadline', 'overdue')) }, rule('stage', 'none_of', ['Approved', 'Delivered', 'Archive'])),
        sort: [{ prop: 'internal_deadline', dir: 'asc' }],
        columns: ['title', 'stage', 'priority', 'assigned_to', 'client_id', 'internal_deadline', 'deadline'] } },
    { name: 'By Department', config: {
        layout: 'board', groupBy: 'department', filter: AND(), sort: [],
        cardProps: ['stage', 'priority', 'client_id', 'internal_deadline', 'deadline'] } },
    { name: 'Forwarded to campaigns', config: {
        layout: 'table', filter: AND(rule('campaign_id', 'not_empty')),
        sort: [{ prop: 'forwarded_at', dir: 'desc' }],
        columns: ['title', 'client_id', 'campaign_id', 'task_type', 'stage', 'forwarded_at', 'delivered_at'] } },
  ],
  clients: [
    { name: 'All Clients', config: { layout: 'table', filter: AND(), sort: [{ prop: 'name', dir: 'asc' }] } },
    { name: 'My Clients', config: { layout: 'table', filter: OR(rule('am_owner_id', 'is', '__me__'), rule('created_by', 'is', '__me__')), sort: [{ prop: 'name', dir: 'asc' }] } },
    { name: 'Active', config: { layout: 'table', filter: AND(rule('status', 'is', 'Active')), sort: [{ prop: 'name', dir: 'asc' }] } },
    { name: 'By Tier', config: { layout: 'board', groupBy: 'tier', filter: AND(), sort: [],
        cardProps: ['am_owner_id', 'industry', 'platforms'] } },
  ],
  campaigns: [
    { name: 'Table', config: { layout: 'table', groupBy: 'client_id', filter: AND(), sort: [{ prop: 'start_date', dir: 'desc' }] } },
    { name: 'Board', config: { layout: 'board', groupBy: 'status', filter: AND(), sort: [],
        cardProps: ['client_id', 'advertiser_ids', 'start_date', 'report_state'] } },
    { name: 'My Campaigns', config: { layout: 'table', groupBy: 'client_id',
        filter: OR(rule('am_owner_ids', 'contains', '__me__'), rule('advertiser_ids', 'contains', '__me__'), rule('created_by', 'is', '__me__')),
        sort: [{ prop: 'start_date', dir: 'desc' }] } },
    { name: 'Report Due', config: { layout: 'table', filter: AND(rule('report_state', 'is', 'Report due')), sort: [{ prop: 'last_reported', dir: 'asc' }] } },
    { name: 'Finished Campaigns', config: { layout: 'table', filter: AND(rule('status', 'is', 'Finished')), sort: [{ prop: 'end_date', dir: 'desc' }] } },
  ],
}
