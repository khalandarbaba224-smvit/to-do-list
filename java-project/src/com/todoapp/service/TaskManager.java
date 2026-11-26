package com.todoapp.service;

import com.todoapp.model.Priority;
import com.todoapp.model.Task;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Iterator;
import java.util.List;
import java.util.Optional;

/**
 * Manages the lifecycle of tasks: adding, filtering pending tasks,
 * marking tasks as completed, and deleting tasks.
 */
public class TaskManager {
    private final List<Task> tasks = new ArrayList<>();
    private int nextId = 1;

    public Task addTask(String title, String description, Priority priority, LocalDate dueDate) {
        if (title == null || title.trim().isEmpty()) {
            throw new IllegalArgumentException("Task title cannot be empty.");
        }
        Task task = new Task(nextId++, title.trim(), description, priority, dueDate);
        tasks.add(task);
        return task;
    }

    public List<Task> getAllTasks() {
        return Collections.unmodifiableList(tasks);
    }

    public List<Task> getPendingTasks() {
        List<Task> pending = new ArrayList<>();
        for (Task task : tasks) {
            if (!task.isCompleted()) {
                pending.add(task);
            }
        }
        return pending;
    }

    public List<Task> getCompletedTasks() {
        List<Task> completed = new ArrayList<>();
        for (Task task : tasks) {
            if (task.isCompleted()) {
                completed.add(task);
            }
        }
        return completed;
    }

    public Optional<Task> findTaskById(int id) {
        for (Task task : tasks) {
            if (task.getId() == id) {
                return Optional.of(task);
            }
        }
        return Optional.empty();
    }

    public boolean markTaskCompleted(int id) {
        Optional<Task> match = findTaskById(id);
        if (match.isPresent()) {
            match.get().markCompleted();
            return true;
        }
        return false;
    }

    public boolean markTaskPending(int id) {
        Optional<Task> match = findTaskById(id);
        if (match.isPresent()) {
            match.get().markPending();
            return true;
        }
        return false;
    }

    public boolean deleteTask(int id) {
        Iterator<Task> iterator = tasks.iterator();
        while (iterator.hasNext()) {
            if (iterator.next().getId() == id) {
                iterator.remove();
                return true;
            }
        }
        return false;
    }

    public int deleteCompletedTasks() {
        int removed = 0;
        Iterator<Task> iterator = tasks.iterator();
        while (iterator.hasNext()) {
            if (iterator.next().isCompleted()) {
                iterator.remove();
                removed++;
            }
        }
        return removed;
    }
}
