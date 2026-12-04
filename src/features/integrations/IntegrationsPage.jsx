import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Grid from '@mui/material/Grid'
import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import SearchIcon from '@mui/icons-material/Search'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import AdminPageShell from 'src/layouts/components/AdminPageShell'
import AdminEmptyState from 'src/components/admin/AdminEmptyState'
import AdminRefreshButton from 'src/components/admin/AdminRefreshButton'
import StatusPill from 'src/components/admin/StatusPill'
import { getIntegrations } from 'src/services/peopleApi'
import { ops } from 'src/styles/opsSurface'
import { appLabel, cardLinks, categoryOptions, filterIntegrations, groupByCategory, statusMeta, summarize } from './integrationsView'

function ToolCard({ item }) {
  const status = statusMeta(item.status)
  const links = cardLinks(item)
  const missing = item.missingKeys || []
  return (
    <Box
      sx={{ p: 2.25, height: '100%', display: 'flex', flexDirection: 'column', gap: 1.25, bgcolor: ops.canvas, borderRadius: ops.radiusLg, boxShadow: ops.shadowCard, border: `1px solid ${ops.hairline}` }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
        <Typography sx={{ fontSize: 15, fontWeight: 600 }}>{item.name}</Typography>
        <StatusPill tone={status.tone} size='sm'>
          {status.label}
        </StatusPill>
      </Box>
      <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>{item.purpose}</Typography>
      <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
        {item.usedBy.map(app => (
          <Chip key={app} size='small' variant='outlined' label={appLabel(app)} />
        ))}
      </Box>
      {item.note ? <Typography sx={{ fontSize: 12, color: ops.mute }}>{item.note}</Typography> : null}
      {missing.length ? (
        <Typography sx={{ fontSize: 12, color: ops.warningFg, fontFamily: ops.mono, wordBreak: 'break-word' }}>Missing here: {missing.join(', ')}</Typography>
      ) : null}
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 'auto', pt: 0.5 }}>
        {links.length ? (
          links.map(l => (
            <Button
              key={l.url}
              size='small'
              variant={l.primary ? 'contained' : 'outlined'}
              component='a'
              href={l.url}
              target='_blank'
              rel='noopener noreferrer'
              endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}
              sx={{ textTransform: 'none' }}
            >
              {l.label}
            </Button>
          ))
        ) : (
          <Typography sx={{ fontSize: 12, color: ops.mute }}>No vendor console to open.</Typography>
        )}
      </Box>
    </Box>
  )
}

/** Every outside service NetQwix depends on, with a way to open each one. Links only; no passwords are stored. */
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
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center', mb: 2 }}>
            <TextField
              size='small'
              placeholder='Search tools'
              value={search}
              onChange={e => setSearch(e.target.value)}
              inputProps={{ 'aria-label': 'Search tools' }}
              InputProps={{ startAdornment: <InputAdornment position='start'><SearchIcon fontSize='small' /></InputAdornment> }}
              sx={{ minWidth: 260 }}
            />
            {items.length ? (
              <Typography sx={{ fontSize: 12.5, color: 'text.secondary' }}>
                {totals.total} tools. {totals.configured} set up on this server
                {totals.needsAttention ? `, ${totals.needsAttention} need attention` : ''}.
              </Typography>
            ) : null}
          </Box>
          <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', mb: 3 }}>
            {options.map(o => (
              <Chip key={o.value} label={o.label} clickable onClick={() => setCategory(o.value)} color={category === o.value ? 'primary' : 'default'} variant={category === o.value ? 'filled' : 'outlined'} size='small' />
            ))}
          </Box>

          {q.isLoading ? (
            <Typography sx={{ color: 'text.secondary' }}>Loading…</Typography>
          ) : groups.length ? (
            groups.map(g => (
              <Box key={g.category} sx={{ mb: 3.5 }}>
                <Typography sx={{ fontFamily: ops.mono, fontSize: 11, letterSpacing: '0.05em', textTransform: 'uppercase', color: ops.mute, mb: 1.25 }}>{g.label}</Typography>
                <Grid container spacing={2}>
                  {g.items.map(item => (
                    <Grid item xs={12} md={6} xl={4} key={item.id}>
                      <ToolCard item={item} />
                    </Grid>
                  ))}
                </Grid>
              </Box>
            ))
          ) : (
            <AdminEmptyState title='No tools match' description='Try a different search or choose All.' compact />
          )}
        </>
      )}
    </AdminPageShell>
  )
}
