import { useMemo } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import AdminEmptyState from 'src/components/admin/AdminEmptyState'
import AreaTrend from 'src/components/admin/charts/AreaTrend'
import ChartCard from 'src/components/admin/charts/ChartCard'
import KpiTile from 'src/components/admin/KpiTile'
import { shortDay } from 'src/features/command-center/chartData'
import { getGrowthPosthog } from 'src/services/peopleApi'
import { ops } from 'src/styles/opsSurface'
import { formatInt, formatPct, timeAgo } from 'src/utils/format'
import {
  aiSummary,
  dailyTrend,
  errorSummary,
  eventLabel,
  funnelRows,
  isEmptyPosthog,
  posthogTiles,
  screenLabel,
  sourceLabel,
  webVitalRows
} from './posthogView'
import { Box, Button, Chip, Grid, Table, TableBody, TableCell, TableHead, TableRow, Typography } from 'src/components/ui/muiBridge'

const VITAL_CHIP_SX = {
  good: { bgcolor: ops.successBg, color: ops.successFg },
  'needs-improvement': { bgcolor: ops.warningBg, color: ops.warningFg },
  poor: { bgcolor: ops.errorSoft, color: ops.dangerFg },
  empty: { bgcolor: ops.canvasSoft2, color: ops.mute }
}

function MiniTable({ label, headers, rows }) {
  return (
    <Table size='small' aria-label={label}>
      <TableHead>
        <TableRow>
          {headers.map((h, i) => (
            <TableCell key={h} align={i ? 'right' : 'left'} sx={{ fontFamily: ops.mono, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', color: ops.mute }}>{h}</TableCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map(r => (
          <TableRow key={r.key}>
            {r.cells.map((c, i) => (
              <TableCell key={i} align={i ? 'right' : 'left'} sx={{ fontVariantNumeric: 'tabular-nums', wordBreak: 'break-all' }}>{c}</TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

/** Web + app behaviour from PostHog. Read-only summary; PostHog itself holds the full detail. */
export default function PostHogTab({ days }) {
  const q = useQuery({ queryKey: ['growth', 'posthog', days], queryFn: () => getGrowthPosthog(days), placeholderData: keepPreviousData })
  const data = q.data
  const tiles = useMemo(() => posthogTiles(data), [data])
  const trend = useMemo(() => dailyTrend(data?.daily), [data])
  const funnel = useMemo(() => funnelRows(data?.funnel), [data])
  const vitals = useMemo(() => webVitalRows(data?.webVitals), [data?.webVitals])
  const errors = useMemo(() => errorSummary(data?.errors), [data?.errors])
  const ai = useMemo(() => aiSummary(data?.ai), [data?.ai])

  if (data && !data.configured) {
    return (
      <AdminEmptyState
        title='PostHog is not connected to admin yet'
        description='On the API server set POSTHOG_PERSONAL_API_KEY (a PostHog personal API key with the “Query: read” scope) and POSTHOG_PROJECT_ID, then restart the API. The key stays on the server and is never sent to this page.'
      />
    )
  }

  const empty = isEmptyPosthog(data)

  return (
    <Grid container spacing={2.5}>
      <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <Typography sx={{ fontSize: 12.5, color: 'text.secondary' }}>
          {data?.generatedAt ? `Updated ${timeAgo(data.generatedAt)}. Cached for 10 minutes.` : q.error ? '' : 'Loading…'}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {data?.webVitalsUrl ? (
            <Button size='small' variant='outlined' href={data.webVitalsUrl} target='_blank' rel='noopener noreferrer'>
              Web vitals
            </Button>
          ) : null}
          {data?.errorTrackingUrl ? (
            <Button size='small' variant='outlined' href={data.errorTrackingUrl} target='_blank' rel='noopener noreferrer'>
              Errors
            </Button>
          ) : null}
          {data?.aiUrl ? (
            <Button size='small' variant='outlined' href={data.aiUrl} target='_blank' rel='noopener noreferrer'>
              AI traces
            </Button>
          ) : null}
          {data?.replayUrl ? (
            <Button size='small' variant='outlined' href={data.replayUrl} target='_blank' rel='noopener noreferrer'>
              Watch recordings
            </Button>
          ) : null}
          {data?.projectUrl ? (
            <Button size='small' variant='outlined' href={data.projectUrl} target='_blank' rel='noopener noreferrer'>
              Open in PostHog
            </Button>
          ) : null}
        </Box>
      </Grid>

      {q.error ? (
        <Grid item xs={12}>
          <ChartCard title='PostHog' error={q.error} />
        </Grid>
      ) : null}

      {empty ? (
        <Grid item xs={12}>
          <AdminEmptyState compact title='No events yet' description='PostHog is connected but has not received events in this period. Check that the production API and website have the PostHog project token set.' />
        </Grid>
      ) : null}

      {(tiles.length ? tiles : Array.from({ length: 6 }, (_, i) => ({ key: i, label: ' ', value: ' ' }))).map(t => (
        <Grid item xs={6} sm={4} md={2} key={t.key}>
          <KpiTile label={t.label} value={t.value} hint={t.hint} loading={!data} />
        </Grid>
      ))}

      <Grid item xs={12}>
        <ChartCard title='People and page views per day' subtitle={`Last ${days} days`} loading={q.isLoading} empty={data && !trend.categories.length}>
          <AreaTrend series={trend.series} categories={trend.categories.map(shortDay)} height={260} />
        </ChartCard>
      </Grid>

      <Grid item xs={12} lg={6}>
        <ChartCard title='Booking steps' subtitle='Unique people who reached each step' loading={q.isLoading}>
          {data ? (
            <Box sx={{ display: 'grid', gap: 1.25 }}>
              {funnel.map(s => (
                <Box key={s.key}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.25 }}>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 500 }}>{s.label}</Typography>
                    <Typography sx={{ fontSize: 12.5, color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
                      {formatInt(s.users)}
                      {s.ofPrevious !== null ? ` · ${formatPct(s.ofPrevious, 0)} of previous` : ''}
                    </Typography>
                  </Box>
                  <Box sx={{ height: 8, borderRadius: 4, bgcolor: ops.canvasSoft2 }}>
                    <Box sx={{ height: '100%', width: `${Math.max(s.users ? 2 : 0, Math.round((s.ofFirst || 0) * 100))}%`, borderRadius: 4, bgcolor: ops.accent }} />
                  </Box>
                </Box>
              ))}
              <Typography sx={{ fontSize: 12, color: ops.mute, mt: 0.5 }}>{data.note}</Typography>
            </Box>
          ) : null}
        </ChartCard>
      </Grid>

      <Grid item xs={12} lg={6}>
        <ChartCard title='Where visitors come from' subtitle='By campaign source, or referring site' loading={q.isLoading} empty={data && !data.sources.length}>
          <MiniTable label='Traffic sources' headers={['Source', 'People', 'Page views']} rows={(data?.sources || []).map(s => ({ key: s.source, cells: [sourceLabel(s.source), formatInt(s.users), formatInt(s.views)] }))} />
        </ChartCard>
      </Grid>

      <Grid item xs={12} lg={6}>
        <ChartCard title='Top pages' loading={q.isLoading} empty={data && !data.topPages.length}>
          <MiniTable label='Top pages' headers={['Page', 'Views', 'People']} rows={(data?.topPages || []).map(p => ({ key: p.path, cells: [p.path, formatInt(p.views), formatInt(p.users)] }))} />
        </ChartCard>
      </Grid>

      <Grid item xs={12} lg={6}>
        <ChartCard title='Top app screens' subtitle='Screen views in the mobile app' loading={q.isLoading} empty={data && !(data.topScreens || []).length} emptyText='No app screen views yet'>
          <MiniTable label='Top app screens' headers={['Screen', 'Views', 'People']} rows={(data?.topScreens || []).map(s => ({ key: s.screen, cells: [screenLabel(s.screen), formatInt(s.views), formatInt(s.users)] }))} />
        </ChartCard>
      </Grid>

      <Grid item xs={12} lg={6}>
        <ChartCard title='Most common actions' subtitle='Page views and tracked app events' loading={q.isLoading} empty={data && !data.topEvents.length}>
          <MiniTable label='Top events' headers={['Event', 'Times', 'People']} rows={(data?.topEvents || []).map(e => ({ key: e.event, cells: [eventLabel(e.event), formatInt(e.total), formatInt(e.users)] }))} />
        </ChartCard>
      </Grid>

      <Grid item xs={12} lg={6}>
        <ChartCard
          title='Core Web Vitals (p75)'
          subtitle={data ? `${formatInt(data.webVitals?.samples)} samples · Website` : 'Website performance'}
          actions={
            data?.webVitalsUrl ? (
              <Button size='small' href={data.webVitalsUrl} target='_blank' rel='noopener noreferrer'>
                Details
              </Button>
            ) : null
          }
          loading={q.isLoading}
          empty={data && !data.webVitals?.samples}
          emptyText='No Web Vitals samples yet'
        >
          <Grid container spacing={1.5}>
            {vitals.map(v => (
              <Grid item xs={6} key={v.key}>
                <Box sx={{ p: 1.5, borderRadius: ops.radiusMd, bgcolor: ops.canvasSoft, border: `1px solid ${ops.hairline}` }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                    <Typography sx={{ fontFamily: ops.mono, fontSize: 11, color: ops.mute, textTransform: 'uppercase' }}>{v.label}</Typography>
                    <Chip size='small' label={v.statusLabel} sx={{ height: 20, fontSize: 10.5, fontFamily: ops.mono, ...VITAL_CHIP_SX[v.status] }} />
                  </Box>
                  <Typography sx={{ mt: 0.75, fontFamily: ops.scoreboard, fontSize: 26, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{v.value}</Typography>
                  <Typography sx={{ fontSize: 11.5, color: ops.mute }}>{v.hint}</Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </ChartCard>
      </Grid>

      <Grid item xs={12} lg={6}>
        <ChartCard
          title='Error tracking'
          subtitle={
            data
              ? `${formatInt(errors.total)} errors · ${formatInt(errors.issues)} issues · ${formatInt(errors.users)} people affected`
              : 'Web, API, and mobile exceptions'
          }
          actions={
            data?.errorTrackingUrl ? (
              <Button size='small' href={data.errorTrackingUrl} target='_blank' rel='noopener noreferrer'>
                Open issues
              </Button>
            ) : null
          }
          loading={q.isLoading}
          empty={data && !errors.total}
          emptyText='No exceptions captured in this period'
        >
          <MiniTable
            label='Top exceptions'
            headers={['Error', 'Events', 'People']}
            rows={errors.top.map(err => ({ key: err.key, cells: [err.label, err.totalLabel, err.usersLabel] }))}
          />
        </ChartCard>
      </Grid>

      <Grid item xs={12}>
        <ChartCard
          title='AI & OpenAI usage'
          subtitle={
            data
              ? `${ai.callsLabel} calls · ${ai.tokensLabel} tokens · ${ai.costLabel} est. cost · ${ai.latencyLabel} avg latency · ${ai.errorsLabel} errors`
              : 'LLM completions, embeddings, and transcriptions'
          }
          actions={
            data?.aiUrl ? (
              <Button size='small' href={data.aiUrl} target='_blank' rel='noopener noreferrer'>
                LLM analytics
              </Button>
            ) : null
          }
          loading={q.isLoading}
          empty={data && !ai.calls}
          emptyText='No AI calls tracked yet'
        >
          <MiniTable
            label='AI usage by feature'
            headers={['Feature', 'Model', 'Calls', 'Cost', 'Errors']}
            rows={ai.byFeature.map(f => ({ key: f.key, cells: [f.feature, f.model, f.callsLabel, f.costLabel, f.errorsLabel] }))}
          />
        </ChartCard>
      </Grid>
    </Grid>
  )
}
