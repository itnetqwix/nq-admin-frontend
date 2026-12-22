import toast from 'react-hot-toast'
import { errorText } from 'src/features/outreach/api'

export const notify = msg => toast.success(msg)
export const notifyError = e => toast.error(errorText(e), { duration: 7000 })
