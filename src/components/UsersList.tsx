import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../redux/store';
import { fetchAllUsers, deleteExistingUser } from '../redux/slices/usersSlice';
import { Button } from './ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { EditUserModal } from './EditUserModal';
import { UserInfoModal } from './UserInfoModal';
import { AddUserModal } from './AddUserModal';
import type { User } from '../api/usersApi';

export const UsersList = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { items, loading, error } = useSelector((state: RootState) => state.users);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    dispatch(fetchAllUsers());
  }, [dispatch]);

  const handleDelete = (id: number) => {
    if (confirm('Вы уверены что хотите удалить этого пользователя?')) {
      dispatch(deleteExistingUser(id));
    }
  };

  const handleLoadUsers = () => {
    dispatch(fetchAllUsers());
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setShowEditModal(true);
  };

  const handleInfoUser = (user: User) => {
    setSelectedUser(user);
    setShowInfoModal(true);
  };

  return (
    <div className="p-6 min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800">Пользователи</h1>
          <Button onClick={() => setShowAddModal(true)} className="font-medium">
            + Add
          </Button>
        </div>

        {showAddModal && (
          <AddUserModal
            onClose={() => setShowAddModal(false)}
            onSuccess={() => {
              setShowAddModal(false);
              handleLoadUsers();
            }}
          />
        )}

        {showInfoModal && selectedUser && (
          <UserInfoModal
            user={selectedUser}
            onClose={() => {
              setShowInfoModal(false);
              setSelectedUser(null);
            }}
          />
        )}

        {showEditModal && selectedUser && (
          <EditUserModal
            user={selectedUser}
            onSuccess={() => {
              setShowEditModal(false);
              setSelectedUser(null);
              handleLoadUsers();
            }}
            onCancel={() => {
              setShowEditModal(false);
              setSelectedUser(null);
            }}
          />
        )}

        <div className="flex gap-4 mb-8">
          <Button onClick={handleLoadUsers} disabled={loading} variant="outline">
            Обновить
          </Button>
        </div>

        {error && (
          <Card className="mb-6 border-red-200 bg-red-50">
            <CardContent className="text-red-700 pt-6">
              {error}
            </CardContent>
          </Card>
        )}

        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
          </div>
        )}

        {!loading && items.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-gray-500 text-lg">Нет пользователей. Добавьте первого!</p>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4">
          {items.map((user) => (
            <Card key={user.id}>
              <CardHeader>
                <CardTitle className="text-2xl">{user.name}</CardTitle>
                <p className="text-sm text-gray-600 mt-1">{user.email}</p>
                {user.phone && <p className="text-sm text-gray-600">{user.phone}</p>}
                {user.role && <p className="text-sm text-gray-600">Роль: {user.role}</p>}
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Button
                    onClick={() => handleInfoUser(user)}
                    variant="outline"
                  >
                    Info
                  </Button>
                  <Button
                    onClick={() => handleEditUser(user)}
                    variant="secondary"
                  >
                    Edit
                  </Button>
                  <Button
                    onClick={() => handleDelete(user.id)}
                    variant="destructive"
                  >
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};
