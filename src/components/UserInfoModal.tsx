import { Button } from './ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import type { User } from '../api/usersApi';

interface UserInfoModalProps {
  user: User;
  onClose: () => void;
}

export const UserInfoModal = ({ user, onClose }: UserInfoModalProps) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Информация о пользователе</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div>
              <p className="text-xs text-gray-500 uppercase font-semibold">ID</p>
              <p className="text-sm text-gray-800">{user.id}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500 uppercase font-semibold">Имя</p>
              <p className="text-sm text-gray-800">{user.name}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500 uppercase font-semibold">Email</p>
              <p className="text-sm text-gray-800">{user.email}</p>
            </div>

            {user.phone && (
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold">Телефон</p>
                <p className="text-sm text-gray-800">{user.phone}</p>
              </div>
            )}

            {user.role && (
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold">Роль</p>
                <p className="text-sm text-gray-800">{user.role}</p>
              </div>
            )}
          </div>

          <Button
            onClick={onClose}
            className="w-full mt-6"
          >
            Закрыть
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};
