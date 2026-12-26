import Link from 'next/link'
import { useRouter } from 'next/router'
import { useCallback, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import AdminUser360Tabs from 'src/features/users/user360/AdminUser360Tabs'
import ObservabilityLinks from 'src/layouts/components/ObservabilityLinks'
import { getUser360, getUserAssets, getUserLessons, getUserReviews, getUserTimeline } from 'src/services/user360Api'
import { Box, Breadcrumbs, Button, CircularProgress, Container, IconButton, Link as MuiLink, Stack, Tooltip, Typography } from 'src/components/ui/muiBridge'
import { muiIcon } from 'src/components/ui/icons'
const HomeOutlinedIcon = muiIcon('HomeOutlined')
const PersonSearchOutlinedIcon = muiIcon('PersonSearchOutlined')
const ContentCopyOutlinedIcon = muiIcon('ContentCopyOutlined')

export default function User360Page() {
  const router = useRouter()
  const userId = useMemo(() => {
    if (!router.isReady) return null
    const raw = router.query?.id
    const v = Array.isArray(raw) ? raw[0] : raw
    if (v == null || v === 'undefined' || String(v).trim() === '') return null
    return String(v)
  }, [router.isReady, router.query?.id])

  const [tab, setTab] = useState(0)
  const [overviewLoading, setOverviewLoading] = useState(true)
  const [lessonsLoading, setLessonsLoading] = useState(false)
  const [reviewsLoading, setReviewsLoading] = useState(false)
  const [assetsLoading, setAssetsLoading] = useState(false)
  const [timelineLoading, setTimelineLoading] = useState(false)

  const [userData, setUserData] = useState(null)
  const [lessons, setLessons] = useState({ items: [], pagination: { page: 1, limit: 20, total: 0 } })
  const [reviews, setReviews] = useState({ items: [], pagination: { page: 1, limit: 20, total: 0 } })
  const [assets, setAssets] = useState({
    clips: { items: [], pagination: { page: 1, limit: 20, total: 0 } },
    reports: { items: [], pagination: { page: 1, limit: 20, total: 0 } },
    savedSessions: { items: [], pagination: { page: 1, limit: 20, total: 0 } }
  })
  const [timeline, setTimeline] = useState({ items: [], pagination: { page: 1, limit: 30, total: 0 } })

  const [query, setQuery] = useState({
    lessons: { page: 1, limit: 20, sortBy: 'createdAt', sortOrder: 'desc', status: '', search: '' },
    reviews: { page: 1, limit: 20, sortBy: 'createdAt', sortOrder: 'desc', status: '', search: '' },
    assets: { page: 1, limit: 20, sortBy: 'createdAt', sortOrder: 'desc', search: '' },
    activity: { page: 1, limit: 30, eventType: '', category: '' }
  })

  useEffect(() => {
    if (!router.isReady) return
    const qTab = router.query.tab
    if (qTab != null && qTab !== '') {
      const n = Number(Array.isArray(qTab) ? qTab[0] : qTab)
      if (!Number.isNaN(n) && n >= 0 && n <= 10) setTab(n)
    }
    const qCat = router.query.category
    if (qCat != null && qCat !== '') {
      setQuery(prev => ({
        ...prev,
        activity: {
          ...prev.activity,
          category: String(Array.isArray(qCat) ? qCat[0] : qCat),
          page: 1
        }
      }))
    }
  }, [router.isReady, router.query.tab, router.query.category])

  const updateSectionQuery = (section, nextPatch) => {
    setQuery(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        ...nextPatch
      }
    }))
  }

  useEffect(() => {
    if (!router.isReady || !userId) return
    let cancelled = false
    ;(async () => {
      setOverviewLoading(true)
      try {
        const u = await getUser360(userId)
        if (!cancelled) setUserData(u)
      } catch (e) {
        if (!cancelled) {
          setUserData(null)
          toast.error(e?.message || 'Failed to load user')
        }
      } finally {
        if (!cancelled) setOverviewLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [router.isReady, userId])

  useEffect(() => {
    if (!userId || tab !== 1) return
    let cancelled = false
    ;(async () => {
      setLessonsLoading(true)
      try {
        const d = await getUserLessons(userId, query.lessons)
        if (!cancelled) setLessons(d)
      } catch (e) {
        if (!cancelled) {
          setLessons({ items: [], pagination: { page: 1, limit: 20, total: 0 } })
          toast.error(e?.message || 'Failed to load lessons')
        }
      } finally {
        if (!cancelled) setLessonsLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [userId, tab, query.lessons])

  useEffect(() => {
    if (!userId || tab !== 2) return
    let cancelled = false
    ;(async () => {
      setReviewsLoading(true)
      try {
        const d = await getUserReviews(userId, query.reviews)
        if (!cancelled) setReviews(d)
      } catch (e) {
        if (!cancelled) {
          setReviews({ items: [], pagination: { page: 1, limit: 20, total: 0 } })
          toast.error(e?.message || 'Failed to load reviews')
        }
      } finally {
        if (!cancelled) setReviewsLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [userId, tab, query.reviews])

  useEffect(() => {
    if (!userId || tab !== 3) return
    let cancelled = false
    ;(async () => {
      setAssetsLoading(true)
      try {
        const d = await getUserAssets(userId, { ...query.assets, section: 'clips' })
        if (!cancelled) setAssets(d)
      } catch (e) {
        if (!cancelled) {
          setAssets({
            clips: { items: [], pagination: { page: 1, limit: 20, total: 0 } },
            reports: { items: [], pagination: { page: 1, limit: 20, total: 0 } },
            savedSessions: { items: [], pagination: { page: 1, limit: 20, total: 0 } }
          })
          toast.error(e?.message || 'Failed to load clips')
        }
      } finally {
        if (!cancelled) setAssetsLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [userId, tab, query.assets])

  useEffect(() => {
    if (!userId || tab !== 4) return
    let cancelled = false
    ;(async () => {
      setAssetsLoading(true)
      try {
        const d = await getUserAssets(userId, { ...query.assets, section: 'plans' })
        if (!cancelled) setAssets(d)
      } catch (e) {
        if (!cancelled) {
          setAssets({
            clips: { items: [], pagination: { page: 1, limit: 20, total: 0 } },
            reports: { items: [], pagination: { page: 1, limit: 20, total: 0 } },
            savedSessions: { items: [], pagination: { page: 1, limit: 20, total: 0 } }
          })
          toast.error(e?.message || 'Failed to load plans')
        }
      } finally {
        if (!cancelled) setAssetsLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [userId, tab, query.assets])

  useEffect(() => {
    if (!userId || tab !== 5) return
    let cancelled = false
    ;(async () => {
      setTimelineLoading(true)
      try {
        const d = await getUserTimeline(userId, query.activity)
        if (!cancelled) setTimeline(d)
      } catch (e) {
        if (!cancelled) {
          setTimeline({ items: [], pagination: { page: 1, limit: 30, total: 0 } })
          toast.error(e?.message || 'Failed to load activity timeline')
        }
      } finally {
        if (!cancelled) setTimelineLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [userId, tab, query.activity])

  const refreshActiveTab = useCallback(async () => {
    if (!userId) return
    try {
      if (tab === 0) {
        setUserData(await getUser360(userId))
      } else if (tab === 1) {
        setLessons(await getUserLessons(userId, query.lessons))
      } else if (tab === 2) {
        setReviews(await getUserReviews(userId, query.reviews))
      } else if (tab === 3) {
        setAssets(await getUserAssets(userId, { ...query.assets, section: 'clips' }))
      } else if (tab === 4) {
        setAssets(await getUserAssets(userId, { ...query.assets, section: 'plans' }))
      } else if (tab === 5) {
        setTimeline(await getUserTimeline(userId, query.activity))
      }
    } catch (e) {
      toast.error(e?.message || 'Refresh failed')
    }
  }, [userId, tab, query.lessons, query.reviews, query.assets, query.activity])

  const copyText = (label, text) => {
    if (!text) return
    void navigator.clipboard.writeText(String(text)).then(() => toast.success(`${label} copied`))
  }

  const displayName =
    userData?.overview?.identity?.fullname ||
    userData?.user?.fullname ||
    'User profile'

  if (!router.isReady) {
    return (
      <Box sx={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'grey.50' }}>
        <CircularProgress />
      </Box>
    )
  }

  if (!userId) {
    return (
      <Container maxWidth='md' sx={{ py: 6 }}>
        <Box sx={{ p: 4, borderRadius: 2, bgcolor: 'background.paper', boxShadow: 1 }}>
          <Typography variant='h6' sx={{ mb: 1 }}>User not found</Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
            The link may be invalid or the user id is missing.
          </Typography>
          <Button component={Link} href='/apps/manage-trainer' variant='contained'>
            Back to trainers
          </Button>
        </Box>
      </Container>
    )
  }

  return (
    <Box sx={{ bgcolor: 'grey.50', minHeight: 0, pb: { xs: 2, md: 6 } }}>
      <Container maxWidth='xl' sx={{ pt: { xs: 1, md: 3 }, px: { xs: 0, sm: 3 } }}>
        <Breadcrumbs sx={{ mb: 2, px: { xs: 1, sm: 0 } }} separator='/'>
          <MuiLink component={Link} href='/home' underline='hover' color='inherit' sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <HomeOutlinedIcon sx={{ fontSize: 18 }} /> Home
          </MuiLink>
          <MuiLink component={Link} href='/apps/manage-trainer' underline='hover' color='inherit'>
            Trainers
          </MuiLink>
          <Typography color='text.primary' sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <PersonSearchOutlinedIcon sx={{ fontSize: 18 }} /> User console
          </Typography>
        </Breadcrumbs>

        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          alignItems={{ xs: 'flex-start', md: 'center' }}
          justifyContent='space-between'
          sx={{ mb: 2, px: { xs: 1, sm: 0 } }}
        >
          <Box>
            <Typography variant='h4' component='h1' sx={{ fontWeight: 700, letterSpacing: '-0.02em', mb: 0.5, fontSize: { xs: 22, sm: 28, md: 34 }, wordBreak: 'break-word' }}>
              {overviewLoading && !userData ? 'Loading…' : displayName}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              Full access view for support, moderation, and billing context.
            </Typography>
          </Box>
          <Stack direction='row' spacing={1} alignItems='center' flexWrap='wrap' useFlexGap sx={{ width: { xs: '100%', md: 'auto' } }}>
            <Button
              size='small'
              variant='outlined'
              component={Link}
              href={`/apps/audit-logs?userId=${encodeURIComponent(userId)}`}
              sx={{ textTransform: 'none' }}
            >
              Audit log
            </Button>
            <ObservabilityLinks userId={userId} dense />
            <Tooltip title='Copy MongoDB user id'>
              <Button
                size='small'
                variant='outlined'
                startIcon={<ContentCopyOutlinedIcon />}
                onClick={() => copyText('User ID', userId)}
                sx={{ textTransform: 'none' }}
              >
                Copy ID
              </Button>
            </Tooltip>
            {userData?.user?.email ? (
              <Tooltip title='Copy email'>
                <IconButton size='small' onClick={() => copyText('Email', userData.user.email)} aria-label='copy email'>
                  <ContentCopyOutlinedIcon fontSize='small' />
                </IconButton>
              </Tooltip>
            ) : null}
          </Stack>
        </Stack>

        <Box
          sx={{
            borderRadius: 2,
            bgcolor: 'background.paper',
            boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
            border: '1px solid',
            borderColor: 'divider',
            overflow: 'hidden'
          }}
        >
          {overviewLoading && !userData ? (
            <Box sx={{ py: 12, display: 'flex', justifyContent: 'center' }}>
              <CircularProgress />
            </Box>
          ) : (
            <AdminUser360Tabs
              userId={userId}
              tab={tab}
              onTabChange={setTab}
              userData={userData}
              lessons={lessons}
              reviews={reviews}
              assets={assets}
              timeline={timeline}
              loadingLessons={lessonsLoading}
              loadingReviews={reviewsLoading}
              loadingAssets={assetsLoading}
              loadingTimeline={timelineLoading}
              onRefresh={refreshActiveTab}
              query={query}
              onQueryChange={updateSectionQuery}
              hardDeletePolicy={userData?.policy}
            />
          )}
        </Box>
      </Container>
    </Box>
  )
}
