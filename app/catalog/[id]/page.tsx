import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function SubfolderPage({
  params,
}: {
  params: { id: string }
}) {
  const supabase = await createClient()

  const { data: subfolders } = await supabase
    .from('subfolders')
    .select('*')
    .eq('folder_id', params.id)

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold mb-4">子目錄</h1>

      {subfolders?.length ? (
        subfolders.map((item) => (
          <Link key={item.id} href={`/product/${item.id}`}>
            <div className="p-4 border rounded mb-2 cursor-pointer hover:bg-gray-100">
              {item.name}
            </div>
          </Link>
        ))
      ) : (
        <p>沒有子目錄</p>
      )}
    </main>
  )
}