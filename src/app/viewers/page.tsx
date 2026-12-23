import { listViewerUsersAction } from '@/app/actions/viewer';
import { ViewerUserList } from './viewer-user-list';

export default async function ViewersPage() {
  const { users } = await listViewerUsersAction();

  return (
    <div className="aurialy">
      <div className="container mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold text-white/90 mb-6">閲覧するユーザー</h1>
        <ViewerUserList users={users} />
      </div>
    </div>
  );
}
