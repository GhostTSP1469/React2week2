import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../redux/store';
import {
  updateExistingTodo,
  uploadImage,
  removeImage,
} from '../redux/slices/todoSlice';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import type { TodoItem } from '../api/toDoApi';

interface UpdateTodoFormProps {
  todo: TodoItem;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export const UpdateTodoForm = ({ todo, onSuccess, onCancel }: UpdateTodoFormProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const { loading } = useSelector((state: RootState) => state.todos);

  const [formData, setFormData] = useState({
    name: todo.name,
    description: todo.description,
    isCompleted: todo.isCompleted,
  });
  const [newFiles, setNewFiles] = useState<File[]>([]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target as any;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setNewFiles(Array.from(e.target.files));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const updatePromise = dispatch(
      updateExistingTodo({
        id: todo.id,
        name: formData.name,
        description: formData.description,
        isCompleted: formData.isCompleted,
      })
    );

    if (newFiles.length > 0) {
      dispatch(
        uploadImage({
          id: todo.id,
          files: newFiles,
        })
      );
    }

    await updatePromise;
    onSuccess?.();
  };

  const handleDeleteImage = async (imageName: string) => {
    await dispatch(removeImage(imageName));
  };

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>Редактировать задачу</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Название
            </label>
            <Input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Описание
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={4}
              className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
              disabled={loading}
            />
          </div>

          <div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="isCompleted"
                checked={formData.isCompleted}
                onChange={handleInputChange}
                className="w-4 h-4 rounded"
                disabled={loading}
              />
              <span className="text-sm font-medium text-gray-700">Задача завершена</span>
            </label>
          </div>

          {todo.images && todo.images.length > 0 && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Текущие изображения:</p>
              <div className="flex gap-2 flex-wrap">
                {todo.images.map((image, idx) => (
                  <div key={idx} className="relative">
                    <img
                      src={`http://37.27.29.18:8001/images/${image}`}
                      alt="Todo"
                      className="h-20 w-20 object-cover rounded"
                    />
                    <button
                      type="button"
                      onClick={() => handleDeleteImage(image)}
                      className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-700 transition text-xs"
                      disabled={loading}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Добавить новые изображения
            </label>
            <Input
              type="file"
              multiple
              onChange={handleFileChange}
              accept="image/*"
              disabled={loading}
            />
            {newFiles.length > 0 && (
              <div className="mt-2">
                <p className="text-sm text-gray-600">Новые файлы:</p>
                <ul className="list-disc list-inside">
                  {newFiles.map((file, idx) => (
                    <li key={idx} className="text-sm text-gray-700">
                      {file.name}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <Button
              type="submit"
              disabled={loading}
              className="flex-1"
            >
              {loading ? 'Сохранение...' : 'Сохранить'}
            </Button>
            <Button
              type="button"
              onClick={onCancel}
              disabled={loading}
              variant="outline"
              className="flex-1"
            >
              Отмена
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
