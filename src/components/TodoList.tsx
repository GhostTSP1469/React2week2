import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../redux/store';
import { fetchAllTodos, deleteExistingTodo } from '../redux/slices/todoSlice';
import { UpdateTodoForm } from './UpdateTodoForm';
import { Button } from './ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import type { TodoItem } from '../api/toDoApi';

export const TodoList = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { items, loading, error } = useSelector((state: RootState) => state.todos);
  const [selectedTodo, setSelectedTodo] = useState<TodoItem | null>(null);
  const [showForm, setShowForm] = useState(false);

  const handleDelete = (id: number) => {
    if (confirm('Вы уверены?')) {
      dispatch(deleteExistingTodo(id));
    }
  };

  const handleLoadTodos = () => {
    dispatch(fetchAllTodos());
  };

  const handleEditTodo = (todo: TodoItem) => {
    setSelectedTodo(todo);
    setShowForm(true);
  };

  return (
    <div className="p-6 min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-gray-800">Список задач</h1>

        {showForm && selectedTodo && (
          <UpdateTodoForm
            todo={selectedTodo}
            onSuccess={() => {
              setShowForm(false);
              setSelectedTodo(null);
              handleLoadTodos();
            }}
            onCancel={() => {
              setShowForm(false);
              setSelectedTodo(null);
            }}
          />
        )}

        <div className="flex gap-4 mb-8">
          <Button onClick={handleLoadTodos} disabled={loading}>
            Загрузить задачи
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
              <p className="text-gray-500 text-lg">Нет задач. Добавьте первую задачу!</p>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4">
          {items.map((todo) => (
            <Card key={todo.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle>{todo.name}</CardTitle>
                    <CardDescription>{todo.description}</CardDescription>
                  </div>
                  <span className={`ml-4 px-3 py-1 rounded-full text-sm font-medium ${
                    todo.isCompleted
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {todo.isCompleted ? 'Завершено' : 'В процессе'}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                {todo.images && todo.images.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm text-gray-600 mb-2">Изображения:</p>
                    <div className="flex gap-2 flex-wrap">
                      {todo.images.map((image, idx) => (
                        <img
                          key={idx}
                          src={`http://37.27.29.18:8001/images/${image}`}
                          alt="Todo"
                          className="h-20 w-20 object-cover rounded"
                        />
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <Button
                    onClick={() => handleEditTodo(todo)}
                    variant="secondary"
                  >
                    Редактировать
                  </Button>
                  <Button
                    onClick={() => handleDelete(todo.id)}
                    variant="destructive"
                  >
                    Удалить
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
