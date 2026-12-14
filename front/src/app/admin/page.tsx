import MapEditor from '@/components/map/MapEditor';

// TODO: Заменить на реальную проверку авторизации
async function checkIsAdmin() {
  // Временно возвращаем true для разработки
  return true; 
}

export default async function AdminPage() {
  const isAdmin = await checkIsAdmin();

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-2">Доступ запрещён</h1>
          <p className="text-gray-600">У вас нет прав администратора для редактирования карты.</p>
        </div>
      </div>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <MapEditor />
    </main>
  );
}