import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import LogoutButton from '@/components/LogoutButton'

export default async function CatalogPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // 找到登入者對應的 customers 資料
  const { data: customer, error: customerError } = await supabase
    .from('customers')
    .select('*')
    .eq('auth_user_id', user.id)
    .single()

  if (customerError || !customer) {
    return (
      <main className="min-h-screen p-6 bg-slate-50">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">產品主目錄</h1>
          <LogoutButton />
        </div>
        <p className="text-red-600">
          找不到對應的客戶資料，請先到 customers 表新增資料。
        </p>
      </main>
    )
  }

  // 讀取此客戶可看的 folder 權限
  const { data: permissions, error: permissionError } = await supabase
    .from('customer_folder_permissions')
    .select('folder_id')
    .eq('customer_id', customer.id)

  if (permissionError) {
    return (
      <main className="min-h-screen p-6 bg-slate-50">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">產品主目錄</h1>
          <LogoutButton />
        </div>
        <p className="text-red-600">讀取權限失敗：{permissionError.message}</p>
      </main>
    )
  }

  const folderIds = permissions?.map((item) => item.folder_id) || []

  // 如果沒有任何權限，直接顯示空畫面訊息
  if (folderIds.length === 0) {
    return (
      <main className="min-h-screen bg-slate-50 p-6">
        <div className="flex justify-between items-center mb-2">
          <h1 className="text-3xl font-bold">產品主目錄</h1>
          <LogoutButton />
        </div>

        <p className="mb-6 text-sm text-slate-500">
          目前登入者：{customer.name || user.email}
        </p>

        <p className="text-slate-500">目前沒有你可查看的目錄。</p>
      </main>
    )
  }

  // 只查詢被授權的 folders
  const { data: folders, error: folderError } = await supabase
    .from('folders')
    .select('*')
    .in('id', folderIds)
    .order('sort_order', { ascending: true })

  if (folderError) {
    return (
      <main className="min-h-screen p-6 bg-slate-50">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">產品主目錄</h1>
          <LogoutButton />
        </div>
        <p className="text-red-600">讀取目錄失敗：{folderError.message}</p>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-3xl font-bold">產品主目錄</h1>
        <LogoutButton />
      </div>

      <p className="mb-6 text-sm text-slate-500">
        目前登入者：{customer.name || user.email}
      </p>

      {folders && folders.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-3">
          {folders.map((folder) => (
            <Link key={folder.id} href={`/catalog/${folder.id}`}>
              <div className="bg-white rounded-2xl shadow p-4 cursor-pointer hover:shadow-lg transition">
                <h2 className="text-xl font-semibold">{folder.name}</h2>
                <p className="text-sm text-slate-500 mt-2">
                  {folder.note || '無說明'}
                </p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="text-slate-500">目前沒有你可查看的目錄。</p>
      )}
    </main>
  )
}