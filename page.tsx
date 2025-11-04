"use client";
import React, { useState, useEffect } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

function SortableItem({
  id,
  task,
  editingIndex,
  editingText,
  setEditingText,
  toggleComplete,
  startEditing,
  deleteTask,
  saveEdit,
  cancelEdit,
  index,
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className="flex justify-between items-center mb-2 border-b pb-1 bg-white rounded-md px-2"
    >
      {/* Drag handle */}
      <div
        {...attributes}
        {...listeners}
        className="cursor-move mr-2 select-none"
        aria-label="Drag handle"
      >
        ☰
      </div>

      {editingIndex === index ? (
        <div className="flex w-full">
          <input
            type="text"
            className="flex-grow border rounded-l-lg px-2 py-1 text-black"
            value={editingText}
            onChange={(e) => setEditingText(e.target.value)}
          />
          <button
            onClick={() => saveEdit(index)}
            className="bg-green-500 text-white px-2 rounded-r-lg hover:bg-green-600 ml-1"
          >
            save
          </button>
          <button
            onClick={cancelEdit}
            className="bg-gray-400 text-white px-2 rounded-lg hover:bg-gray-500 ml-1"
          >
            cancel
          </button>
        </div>
      ) : (
        <>
          <span
            onClick={() => toggleComplete(index)}
            className={`cursor-pointer flex-grow ${
              task.completed ? "line-through text-gray-400" : ""
            }`}
          >
            {task.text}
          </span>
          <div className="flex space-x-2">
            <button
              onClick={() => startEditing(index)}
              className="text-yellow-500 hover:text-blue-700"
            >
              edit
            </button>
            <button
              onClick={() => deleteTask(index)}
              className="text-red-500 hover:text-red-700"
            >
              ✕
            </button>
          </div>
        </>
      )}
    </li>
  );
}

export default function Home() {
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("tasks"));
    if (stored) setTasks(stored);
  }, []);

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  const addTask = () => {
    if (task.trim() === "") return;
    setTasks([...tasks, { text: task, completed: false }]);
    setTask("");
  };

  const deleteTask = (index) => {
    setTasks(tasks.filter((_, i) => i !== index));
  };

  const toggleComplete = (index) => {
    const newTasks = [...tasks];
    newTasks[index].completed = !newTasks[index].completed;
    setTasks(newTasks);
  };

  const startEditing = (index) => {
    setEditingIndex(index);
    setEditingText(tasks[index].text);
  };

  const saveEdit = (index) => {
    if (editingText.trim() === "") return;
    const newTasks = [...tasks];
    newTasks[index].text = editingText;
    setTasks(newTasks);
    setEditingIndex(null);
    setEditingText("");
  };

  const cancelEdit = () => {
    setEditingIndex(null);
    setEditingText("");
  };

  const sensors = useSensors(
    useSensor(PointerSensor),

  );

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event) => {
    setActiveId(null);
    const { active, over } = event;

    if (active.id !== over?.id) {
      const oldIndex = tasks.findIndex((_, i) => i.toString() === active.id);
      const newIndex = tasks.findIndex((_, i) => i.toString() === over?.id);

      setTasks((items) => arrayMove(items, oldIndex, newIndex));
    }
  };

  const handleDragCancel = () => {
    setActiveId(null);
  };

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-gray-100 text-black">
      <div className="bg-yellow-100 shadow-lg p-6 rounded-2xl w-80">
        <h1 className="text-2xl font-bold mb-4 text-center">To-Do List</h1>

        <div className="flex mb-4">
          <input
            type="text"
            className="flex-grow border rounded-l-lg px-2 py-1 text-black"
            placeholder="Add a task"
            value={task}
            onChange={(e) => setTask(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") addTask();
            }}
          />
          <button
            onClick={addTask}
            className="bg-yellow-500 text-white px-4 rounded-r-lg hover:bg-yellow-600"
          >
            add
          </button>
        </div>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <SortableContext
            items={tasks.map((_, index) => index.toString())}
            strategy={verticalListSortingStrategy}
          >
            <ul>
              {tasks.map((task, index) => (
                <SortableItem
                  key={index}
                  id={index.toString()}
                  task={task}
                  editingIndex={editingIndex}
                  editingText={editingText}
                  setEditingText={setEditingText}
                  toggleComplete={toggleComplete}
                  startEditing={startEditing}
                  deleteTask={deleteTask}
                  saveEdit={saveEdit}
                  cancelEdit={cancelEdit}
                  index={index}
                />
              ))}
            </ul>
          </SortableContext>

          <DragOverlay>
            {activeId ? (
              <div className="p-2 bg-white rounded-md shadow-lg">
                {tasks[parseInt(activeId)]?.text}
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </main>
  );
}
