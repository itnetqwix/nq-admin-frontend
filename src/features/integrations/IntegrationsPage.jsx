import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ExternalLink, Search } from 'lucide-react'
import AdminPageShell from 'src/layouts/components/AdminPageShell'
import AdminEmptyState from 'src/components/admin/AdminEmptyState'
import AdminRefreshButton from 'src/components/admin/AdminRefreshButton'
import StatusPill from 'src/components/admin/StatusPill'
import { Badge } from 'src/components/ui/badge'
import { Button } from 'src/components/ui/button'
import { Card } from 'src/components/ui/card'
import { Input } from 'src/components/ui/input'
import { getIntegrations } from 'src/services/peopleApi'
import { appLabel, cardLinks, categoryOptions, filterIntegrations, groupByCategory, statusMeta, summarize } from './integrationsView'

function ToolCard({ item }) {
  const status = statusMeta(item.status)
  const links = cardLinks(item)
  const missing = item.missingKeys || []
  return (
    <Card className='flex h-full flex-col gap-3 p-4'>
      <div className='flex items-start justify-between gap-2'>
        <div className='text-[15px] font-semibold'>{item.name}</div>
        <StatusPill tone={status.tone} size='sm'>{status.label}</StatusPill>
      </div>
      <p className='text-sm text-muted'>{item.purpose}</p>
      <div className='flex flex-wrap gap-1.5'>
        {item.usedBy.map(app => (
          <Badge key={app}>{appLabel(app)}</Badge>
        ))}
      </div>
      {item.note ? <p className='text-xs text-muted'>{item.note}</p> : null}
      {missing.length ? <p className='break-words font-mono text-xs text-amber-300'>Missing here: {missing.join(', ')}</p> : null}
      <div className='mt-auto flex flex-wrap gap-2 pt-1'>
        {links.length ? (
          links.map(l => (
            <Button key={l.url} size='sm' variant={l.primary ? 'default' : 'outline'} asChild>
              <a href={l.url} target='_blank' rel='noopener noreferrer'>
                {l.label}
                <ExternalLink size={14} />
              </a>
            </Button>
          ))
        ) : (
          <p className='text-xs text-muted'>No vendor console to open.</p>
        )}
      </div>
    </Card>
  )
}

export default function IntegrationsPage() {
  const q = useQuery({ queryKey: ['integrations'], queryFn: getIntegrations, staleTime: 5 * 60 * 1000 })
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const items = useMemo(() => (Array.isArray(q.data) ? q.data : []), [q.data])
  const options = useMemo(() => categoryOptions(items), [items])
  const groups = useMemo(() => groupByCategory(filterIntegrations(items, { q: search, category })), [items, search, category])
  const totals = useMemo(() => summarize(items), [items])

  return (
    <AdminPageShell
      title='External tools'
      subtitle='Every outside service NetQwix runs on, what it is used for, and a direct way to open it. You still sign in with your own account on each one; nothing is stored here.'
      icon='mdi:application-cog-outline'
      actions={<AdminRefreshButton onClick={() => q.refetch()} loading={q.isFetching} />}
    >
      {q.error ? (
        <AdminEmptyState title='Could not load the tool list' description={String(q.error?.message || q.error)} />
      ) : (
        <>
          <div className='mb-3 flex flex-wrap items-center gap-3'>
            <div className='relative min-w-[240px] flex-1'>
              <Search size={14} className='absolute left-3 top-1/2 -translate-y-1/2 text-muted' />
              <Input className='pl-8' placeholder='Search tools' aria-label='Search tools' value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            {items.length ? (
              <p className='text-xs text-muted'>
                {totals.total} tools. {totals.configured} set up on this server
                {totals.needsAttention ? `, ${totals.needsAttention} need attention` : ''}.
              </p>
            ) : null}
          </div>
          <div className='mb-5 flex flex-wrap gap-1.5'>
            {options.map(o => (
              <button
                key={o.value}
                type='button'
                onClick={() => setCategory(o.value)}
                className={`rounded-full border px-2.5 py-1 text-xs ${category === o.value ? 'border-accent bg-accent/15 text-accent' : 'border-border text-muted'}`}
              >
                {o.label}
              </button>
            ))}
          </div>
          {q.isLoading ? <p className='text-sm text-muted'>Loading…</p> : groups.length ? (
            groups.map(g => (
              <section key={g.category} className='mb-8'>
                <h2 className='mb-3 font-mono text-[11px] uppercase tracking-[0.08em] text-muted'>{g.label}</h2>
                <div className='grid gap-3 md:grid-cols-2 xl:grid-cols-3'>
                  {g.items.map(item => <ToolCard key={item.id} item={item} />)}
                </div>
              </section>
            ))
          ) : (
            <AdminEmptyState title='No tools match' description='Try a different search or choose All.' compact />
          )}
        </>
      )}
    </AdminPageShell>
  )
}
