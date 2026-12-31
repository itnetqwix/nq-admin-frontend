import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'

import AdminDataGrid from 'src/components/admin/AdminDataGrid'
import AdminFilterBar from 'src/components/admin/AdminFilterBar'
import AdminGridContainer from 'src/components/admin/AdminGridContainer'
import OpsSurfaceCard from 'src/components/admin/OpsSurfaceCard'
import { useAdminConfirm } from 'src/components/admin'
import CmsEditorDrawer from 'src/components/admin/content/CmsEditorDrawer'
import AdminPageShell, { AdminPageSection } from 'src/layouts/components/AdminPageShell'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import {
  createEducationResource,
  deleteEducationResource,
  listEducationResources,
  updateEducationResource
} from 'src/services/educationApi'
import { ops } from 'src/styles/opsSurface'
import {
  Box,
  Button,
  Chip,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Switch,
  TextField,
  Tooltip,
  Typography
} from 'src/components/ui/muiBridge'
import { muiIcon } from 'src/components/ui/icons'
import { EMPTY_FORM, bodyFromForm, formFromRow, validateForm } from './educationForm'

const AddIcon = muiIcon('Add')
const EditIcon = muiIcon('Edit')
const DeleteOutlineIcon = muiIcon('DeleteOutline')

const TYPES = [
  { value: 'pdf', label: 'PDF' },
  { value: 'video', label: 'Video' },
  { value: 'link', label: 'Link' }
]
const AUDIENCES = [
  { value: 'trainer', label: 'Coaches only' },
  { value: 'trainee', label: 'Trainees only' },
  { value: 'all', label: 'Everyone' }
]
const AUDIENCE_FILTERS = [{ value: '', label: 'Any audience' }, ...AUDIENCES]

function FilterChip({ active, label, onClick }) {
  return (
    <Chip
      size='small'
      clickable
      onClick={onClick}
      label={label}
      sx={{
        height: 28,
        fontFamily: ops.mono,
        fontSize: 11,
        fontWeight: active ? 600 : 500,
        bgcolor: active ? ops.softIndigo : ops.canvas,
        color: active ? ops.indigoDeep : ops.body,
        border: `1px solid ${active ? ops.indigo : ops.hairline}`
      }}
    />
  )
}

export default function EducationPage() {
  const { confirm, ConfirmDialog } = useAdminConfirm()
  const ability = useContext(AbilityContext)
  const can = (action, subject) => !ability || ability.can('manage', 'all') || ability.can(action, subject)
  const canWrite = can('update', 'admin-nav-education')
  const canDelete = can('delete', 'admin-nav-education')

  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [audienceFilter, setAudienceFilter] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [saving, setSaving] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await listEducationResources()
      const items = Array.isArray(res?.data) ? res.data : []
      setRows(items.map(r => ({ ...r, id: r._id })))
    } catch (err) {
      toast.error(err.message || 'Failed to load the education library')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchData()
  }, [fetchData])

  const visibleRows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return rows.filter(r => {
      if (audienceFilter && r.audience !== audienceFilter) return false
      if (!q) return true
      return [r.title, r.description, r.category, r.url].some(v => String(v || '').toLowerCase().includes(q))
    })
  }, [rows, search, audienceFilter])

  const openCreate = () => {
    setEditId(null)
    setForm({ ...EMPTY_FORM })
    setFormOpen(true)
  }

  const openEdit = row => {
    setEditId(row._id)
    setForm(formFromRow(row))
    setFormOpen(true)
  }

  const change = (field, value) => setForm(prev => ({ ...prev, [field]: value }))

  const handleSave = async () => {
    const problem = validateForm(form)
    if (problem) return toast.error(problem)
    setSaving(true)
    try {
      const body = bodyFromForm(form)
      if (editId) {
        await updateEducationResource(editId, body)
        toast.success('Resource updated.')
      } else {
        await createEducationResource(body)
        toast.success('Resource created.')
      }
      setFormOpen(false)
      void fetchData()
    } catch (err) {
      toast.error(err.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const handleTogglePublished = async row => {
    try {
      await updateEducationResource(row._id, { published: !row.published })
      toast.success(row.published ? 'Unpublished.' : 'Published.')
      void fetchData()
    } catch (err) {
      toast.error(err.message || 'Could not change publish state')
    }
  }

  const requestDelete = async row => {
    const ok = await confirm({
      title: 'Delete resource?',
      message: `"${row.title}" will be removed from the coach Learn library.`,
      confirmLabel: 'Delete',
      variant: 'danger'
    })
    if (!ok) return
    try {
      await deleteEducationResource(row._id)
      toast.success('Resource deleted.')
      void fetchData()
    } catch (err) {
      toast.error(err.message || 'Delete failed')
    }
  }

  const columns = [
    {
      field: 'title',
      headerName: 'Resource',
      flex: 1.6,
      minWidth: 240,
      renderCell: p => (
        <Box sx={{ minWidth: 0, py: 0.5 }}>
          <Typography sx={{ fontSize: 13, fontWeight: 600, color: ops.ink }} noWrap>
            {p.value}
          </Typography>
          <Typography sx={{ fontSize: 11, color: p.row.url ? ops.mute : ops.warningFg }} noWrap>
            {p.row.url || 'No URL yet — add one to publish'}
          </Typography>
        </Box>
      )
    },
    {
      field: 'type',
      headerName: 'Type',
      width: 90,
      renderCell: p => <Chip label={p.value} size='small' sx={{ height: 22, fontFamily: ops.mono, fontSize: 10 }} />
    },
    { field: 'category', headerName: 'Category', width: 170 },
    {
      field: 'audience',
      headerName: 'Audience',
      width: 110,
      renderCell: p => <Chip label={p.value} size='small' sx={{ height: 22, fontFamily: ops.mono, fontSize: 10 }} />
    },
    {
      field: 'order',
      headerName: 'Order',
      width: 80,
      renderCell: p => <Typography sx={{ fontFamily: ops.mono, fontSize: 12 }}>{p.value ?? 0}</Typography>
    },
    {
      field: 'published',
      headerName: 'Published',
      width: 100,
      renderCell: p => (
        <Switch
          size='small'
          checked={!!p.value}
          disabled={!canWrite}
          onChange={() => handleTogglePublished(p.row)}
          onClick={e => e.stopPropagation()}
        />
      )
    },
    {
      field: 'actions',
      headerName: '',
      width: 100,
      sortable: false,
      renderCell: p => (
        <Stack direction='row' spacing={0.25}>
          {canWrite ? (
            <Tooltip title='Edit'>
              <IconButton
                size='small'
                onClick={e => {
                  e.stopPropagation()
                  openEdit(p.row)
                }}
              >
                <EditIcon fontSize='small' />
              </IconButton>
            </Tooltip>
          ) : null}
          {canDelete ? (
            <Tooltip title='Delete'>
              <IconButton
                size='small'
                color='error'
                onClick={e => {
                  e.stopPropagation()
                  void requestDelete(p.row)
                }}
              >
                <DeleteOutlineIcon fontSize='small' />
              </IconButton>
            </Tooltip>
          ) : null}
        </Stack>
      )
    }
  ]

  return (
    <>
      <AdminPageShell
        bare
        icon='mdi:school-outline'
        eyebrow='CMS'
        title='Education library'
        subtitle='Guides, PDFs and how-to videos shown under “Learn” in the coach locker (app and web). Lowest order shows first; unpublished items stay hidden.'
        actions={
          canWrite ? (
            <Button
              variant='contained'
              size='small'
              startIcon={<AddIcon />}
              onClick={openCreate}
              sx={{ textTransform: 'none', bgcolor: ops.indigo, boxShadow: 'none' }}
            >
              New resource
            </Button>
          ) : null
        }
      >
        <OpsSurfaceCard sx={{ p: 0, overflow: 'hidden' }}>
          <AdminPageSection>
            <AdminFilterBar
              searchPlaceholder='Title, description, category, URL…'
              searchValue={search}
              onSearchChange={e => setSearch(e.target.value)}
              onSearchSubmit={() => {}}
              resultCount={visibleRows.length}
              onRefresh={() => void fetchData()}
              refreshLoading={loading}
              helperText='Items without a URL can only be saved unpublished.'
            >
              {AUDIENCE_FILTERS.map(a => (
                <FilterChip
                  key={a.value || 'any'}
                  active={audienceFilter === a.value}
                  label={a.label}
                  onClick={() => setAudienceFilter(a.value)}
                />
              ))}
            </AdminFilterBar>
            <AdminGridContainer>
              <AdminDataGrid
                autoHeight={false}
                rows={visibleRows}
                columns={columns}
                loading={loading}
                getRowHeight={() => 64}
                emptyMessage='No resources yet'
                emptyDescription='Run the seed script for starter placeholders, or add one with New resource.'
              />
            </AdminGridContainer>
          </AdminPageSection>
        </OpsSurfaceCard>
      </AdminPageShell>

      <CmsEditorDrawer
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editId ? 'Edit resource' : 'New resource'}
        subtitle='Coach Learn library'
        onSave={handleSave}
        saving={saving}
        saveLabel={editId ? 'Update' : 'Create'}
        width={{ xs: '100%', sm: 560 }}
      >
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              label='Title'
              fullWidth
              size='small'
              value={form.title}
              onChange={e => change('title', e.target.value)}
              inputProps={{ maxLength: 140 }}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              label='Description (optional)'
              fullWidth
              size='small'
              multiline
              minRows={2}
              value={form.description}
              onChange={e => change('description', e.target.value)}
              inputProps={{ maxLength: 1000 }}
              helperText={`${form.description.length}/1000`}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size='small'>
              <InputLabel>Type</InputLabel>
              <Select label='Type' value={form.type} onChange={e => change('type', e.target.value)}>
                {TYPES.map(t => (
                  <MenuItem key={t.value} value={t.value}>
                    {t.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={8}>
            <TextField
              label='Category'
              fullWidth
              size='small'
              value={form.category}
              onChange={e => change('category', e.target.value)}
              helperText='Items with the same category are grouped under one heading.'
              inputProps={{ maxLength: 60 }}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              label='URL'
              fullWidth
              size='small'
              value={form.url}
              onChange={e => change('url', e.target.value)}
              placeholder='https://…'
              helperText='The PDF, video or page the coach opens. Required to publish.'
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              label='Thumbnail URL (optional)'
              fullWidth
              size='small'
              value={form.thumbnailUrl}
              onChange={e => change('thumbnailUrl', e.target.value)}
              placeholder='https://…'
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth size='small'>
              <InputLabel>Audience</InputLabel>
              <Select label='Audience' value={form.audience} onChange={e => change('audience', e.target.value)}>
                {AUDIENCES.map(a => (
                  <MenuItem key={a.value} value={a.value}>
                    {a.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label='Order'
              fullWidth
              size='small'
              type='number'
              value={form.order}
              onChange={e => change('order', e.target.value)}
              helperText='Lower numbers appear first'
            />
          </Grid>
          <Grid item xs={12}>
            <FormControlLabel
              control={<Switch checked={form.published} onChange={e => change('published', e.target.checked)} />}
              label='Published'
            />
          </Grid>
        </Grid>
      </CmsEditorDrawer>

      {ConfirmDialog}
    </>
  )
}
