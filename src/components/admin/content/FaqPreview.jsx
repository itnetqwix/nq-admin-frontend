import React, { useState } from 'react'

import { useMobilePreviewFrame } from './MobilePreviewFrameContext'
import { Accordion, AccordionDetails, AccordionSummary, Box, Typography } from 'src/components/ui/muiBridge'
import { muiIcon } from 'src/components/ui/icons'
const ExpandMoreIcon = muiIcon('ExpandMore')

/**
 * Mobile FAQ accordion preview — Settings → FAQ in the app.
 */
export default function FaqPreview({ sections = [] }) {
  const frame = useMobilePreviewFrame()
  const [expanded, setExpanded] = useState(null)

  const visible = sections
    .map(sec => ({
      title: String(sec.title || '').trim(),
      items: (sec.items || [])
        .map(it => ({
          q: String(it.q || it.question || '').trim(),
          a: String(it.a || it.answer || '').trim()
        }))
        .filter(it => it.q && it.a)
    }))
    .filter(sec => sec.title && sec.items.length)

  return (
    <Box data-theme='light' sx={{ px: `${frame.contentPadding}px`, py: 1.5, bgcolor: '#f4f6f9', color: '#12161c', minHeight: 320 }}>
      <Typography variant='caption' color='text.secondary' fontWeight={700} sx={{ mb: 1, display: 'block' }}>
        Settings → FAQ
      </Typography>
      {!visible.length ? (
        <Typography variant='body2' color='text.secondary' sx={{ p: 2, textAlign: 'center' }}>
          Add a section with at least one Q&amp;A to preview.
        </Typography>
      ) : (
        visible.map((sec, si) => (
          <Box key={sec.title + si} sx={{ mb: 2 }}>
            <Typography
              fontWeight={800}
              fontSize={13}
              color='#000080'
              sx={{ mb: 0.75, textTransform: 'uppercase', letterSpacing: 0.4 }}
            >
              {sec.title}
            </Typography>
            {sec.items.map((it, ii) => {
              const key = `${si}-${ii}`
              return (
                <Accordion
                  key={key}
                  disableGutters
                  elevation={0}
                  expanded={expanded === key}
                  onChange={() => setExpanded(expanded === key ? null : key)}
                  sx={{
                    mb: 0.75,
                    borderRadius: '8px !important',
                    border: '1px solid #d8dce3',
                    bgcolor: '#fff',
                    '&:before': { display: 'none' }
                  }}
                >
                  <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ fontSize: 20 }} />}>
                    <Typography fontWeight={600} fontSize={14}>
                      {it.q}
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ pt: 0 }}>
                    <Box
                      className='faq-preview-answer'
                      sx={{
                        fontSize: 13,
                        color: 'text.secondary',
                        lineHeight: 1.55,
                        '& p': { m: 0, mb: 1 },
                        '& ul, & ol': { m: 0, mb: 1, pl: 2.5 },
                        '& a': { color: '#000080', textDecoration: 'underline' }
                      }}
                      dangerouslySetInnerHTML={{ __html: it.a }}
                    />
                  </AccordionDetails>
                </Accordion>
              )
            })}
          </Box>
        ))
      )}
    </Box>
  )
}
