import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../redux/store';
import { createNewTodo } from '../redux/slices/todoSlice';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';

interface CreateTodoFormProps {
  onSuccess?: () => void;
}

export const CreateTodoForm = ({ onSuccess }: CreateTodoFormProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const { loading } = useSelector((state: RootState) => state.todos);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });
  const [files, setFiles] = useState<File[]>([]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.description.trim()) {
      alert('Пожалуйста, заполните все поля');
      return;
    }

    const result = await dispatch(
      createNewTodo({
        name: formData.name,
        description: formData.description,
        files: files.length > 0 ? files : undefined,
      })
    );

    if (result.type === createNewTodo.fulfilled.type) {
      setFormData({ name: '', description: '' });
      setFiles([]);
      onSuccess?.();
    }
  };

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>Создать новую задачу</CardTitle>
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
              placeholder="Введите название задачи"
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
              placeholder="Введите описание задачи"
              rows={4}
              className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Изображения (опционально)
            </label>
            <Input
              type="file"
              multiple
              onChange={handleFileChange}
              accept="image/*"
              disabled={loading}
            />
            {files.length > 0 && (
              <div className="mt-2">
                <p className="text-sm text-gray-600">Выбранные файлы:</p>
                <ul className="list-disc list-inside">
                  {files.map((file, idx) => (
                    <li key={idx} className="text-sm text-gray-700">
                      {file.name}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full"
          >
            {loading ? 'Создание...' : 'Создать задачу'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
