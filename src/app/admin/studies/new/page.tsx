import AdminNav from '@/app/admin/components/AdminNav'
import NewStudyForm from './NewStudyForm'

export default function NewStudyPage() {
  return (
    <div className="min-h-screen bg-apryse-gray flex flex-col">
      <AdminNav />
      <NewStudyForm />
    </div>
  )
}
