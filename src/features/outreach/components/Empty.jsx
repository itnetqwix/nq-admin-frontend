import AdminEmptyState from 'src/components/admin/AdminEmptyState'

export default function Empty({ title, description, actionLabel, onAction }) {
  return <AdminEmptyState title={title} description={description} actionLabel={actionLabel} onAction={onAction} compact />
}
