package com.todoapp;

import com.todoapp.model.Priority;
import com.todoapp.model.Task;
import com.todoapp.service.TaskManager;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Scanner;

/**
 * Interactive Console (CLI) entry point for the To-Do List Java Mini Project.
 */
public class TodoConsoleApp {
    private final TaskManager taskManager;
    private final Scanner scanner;

    public TodoConsoleApp() {
        this.taskManager = new TaskManager();
        this.scanner = new Scanner(System.in);
    }

    public static void main(String[] args) {
        new TodoConsoleApp().run();
    }

    public void run() {
        System.out.println("========================================");
        System.out.println("       JAVA TO-DO LIST APPLICATION      ");
        System.out.println("========================================");

        boolean running = true;
        while (running) {
            printMenu();
            String choice = scanner.nextLine().trim();

            switch (choice) {
                case "1":
                    handleAddTask();
                    break;
                case "2":
                    handleViewPendingTasks();
                    break;
                case "3":
                    handleViewAllTasks();
                    break;
                case "4":
                    handleMarkCompleted();
                    break;
                case "5":
                    handleDeleteTask();
                    break;
                case "6":
                    running = false;
                    System.out.println("Exiting To-Do List Application. Goodbye!");
                    break;
                default:
                    System.out.println("Invalid option. Please enter a number between 1 and 6.");
            }
        }
        scanner.close();
    }

    private void printMenu() {
        System.out.println();
        System.out.println("1. Add Task");
        System.out.println("2. View Pending Tasks");
        System.out.println("3. View All Tasks");
        System.out.println("4. Mark Task as Completed");
        System.out.println("5. Delete Task");
        System.out.println("6. Exit");
        System.out.print("Select an option (1-6): ");
    }

    private void handleAddTask() {
        System.out.print("Enter task title: ");
        String title = scanner.nextLine().trim();
        if (title.isEmpty()) {
            System.out.println("Error: Task title cannot be empty.");
            return;
        }

        System.out.print("Enter description (optional): ");
        String description = scanner.nextLine().trim();

        System.out.print("Priority [1=High, 2=Medium, 3=Low] (default Medium): ");
        Priority priority = Priority.fromInput(scanner.nextLine());

        System.out.print("Due date (YYYY-MM-DD, leave blank for none): ");
        String dateInput = scanner.nextLine().trim();
        LocalDate dueDate = null;
        if (!dateInput.isEmpty()) {
            try {
                dueDate = LocalDate.parse(dateInput);
            } catch (DateTimeParseException ex) {
                System.out.println("Invalid date format. Saving task without due date.");
            }
        }

        Task created = taskManager.addTask(title, description, priority, dueDate);
        System.out.println("Added task: " + created);
    }

    private void handleViewPendingTasks() {
        List<Task> pending = taskManager.getPendingTasks();
        System.out.println("\n--- Pending Tasks (" + pending.size() + ") ---");
        if (pending.isEmpty()) {
            System.out.println("No pending tasks. You are all caught up.");
            return;
        }
        for (Task task : pending) {
            System.out.println(task);
        }
    }

    private void handleViewAllTasks() {
        List<Task> all = taskManager.getAllTasks();
        System.out.println("\n--- All Tasks (" + all.size() + ") ---");
        if (all.isEmpty()) {
            System.out.println("No tasks found.");
            return;
        }
        for (Task task : all) {
            System.out.println(task);
        }
    }

    private void handleMarkCompleted() {
        handleViewPendingTasks();
        if (taskManager.getPendingTasks().isEmpty()) {
            return;
        }
        System.out.print("Enter Task ID to mark as completed: ");
        Integer id = parseTaskId(scanner.nextLine());
        if (id == null) {
            return;
        }
        if (taskManager.markTaskCompleted(id)) {
            System.out.println("Task #" + id + " marked as completed.");
        } else {
            System.out.println("Task #" + id + " was not found.");
        }
    }

    private void handleDeleteTask() {
        handleViewAllTasks();
        if (taskManager.getAllTasks().isEmpty()) {
            return;
        }
        System.out.print("Enter Task ID to delete: ");
        Integer id = parseTaskId(scanner.nextLine());
        if (id == null) {
            return;
        }
        if (taskManager.deleteTask(id)) {
            System.out.println("Task #" + id + " deleted.");
        } else {
            System.out.println("Task #" + id + " was not found.");
        }
    }

    private Integer parseTaskId(String raw) {
        try {
            return Integer.parseInt(raw.trim());
        } catch (NumberFormatException ex) {
            System.out.println("Invalid Task ID. Please enter a numeric ID.");
            return null;
        }
    }
}
