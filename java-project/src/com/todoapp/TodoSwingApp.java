package com.todoapp;

import com.todoapp.model.Priority;
import com.todoapp.model.Task;
import com.todoapp.service.TaskManager;

import javax.swing.*;
import javax.swing.table.DefaultTableModel;
import java.awt.*;
import java.util.List;

/**
 * Optional Swing Desktop GUI entry point for the To-Do List Java Mini Project.
 */
public class TodoSwingApp extends JFrame {
    private final TaskManager taskManager = new TaskManager();
    private final DefaultTableModel tableModel;
    private final JTable taskTable;
    private final JTextField titleField;
    private final JComboBox<Priority> priorityCombo;
    private final JComboBox<String> filterCombo;

    public TodoSwingApp() {
        super("Java To-Do List Application");
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setSize(760, 480);
        setLocationRelativeTo(null);
        setLayout(new BorderLayout(12, 12));

        // Top Input Panel
        JPanel inputPanel = new JPanel(new FlowLayout(FlowLayout.LEFT, 8, 10));
        titleField = new JTextField(26);
        priorityCombo = new JComboBox<>(Priority.values());
        JButton addButton = new JButton("Add Task");
        filterCombo = new JComboBox<>(new String[]{"Pending Tasks", "All Tasks", "Completed Tasks"});

        inputPanel.add(new JLabel("Task:"));
        inputPanel.add(titleField);
        inputPanel.add(new JLabel("Priority:"));
        inputPanel.add(priorityCombo);
        inputPanel.add(addButton);
        inputPanel.add(new JLabel("View:"));
        inputPanel.add(filterCombo);

        // Center Task Table
        String[] columns = {"ID", "Title", "Priority", "Status"};
        tableModel = new DefaultTableModel(columns, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false;
            }
        };
        taskTable = new JTable(tableModel);
        taskTable.setSelectionMode(ListSelectionModel.SINGLE_SELECTION);
        taskTable.setRowHeight(26);

        // Bottom Action Panel
        JPanel actionPanel = new JPanel(new FlowLayout(FlowLayout.RIGHT, 8, 10));
        JButton completeButton = new JButton("Mark Completed");
        JButton deleteButton = new JButton("Delete Task");
        actionPanel.add(completeButton);
        actionPanel.add(deleteButton);

        add(inputPanel, BorderLayout.NORTH);
        add(new JScrollPane(taskTable), BorderLayout.CENTER);
        add(actionPanel, BorderLayout.SOUTH);

        addButton.addActionListener(e -> addTask());
        titleField.addActionListener(e -> addTask());
        filterCombo.addActionListener(e -> refreshTable());
        completeButton.addActionListener(e -> markSelectedCompleted());
        deleteButton.addActionListener(e -> deleteSelectedTask());

        refreshTable();
    }

    private void addTask() {
        String title = titleField.getText().trim();
        if (title.isEmpty()) {
            JOptionPane.showMessageDialog(this, "Please enter a task title.", "Validation", JOptionPane.WARNING_MESSAGE);
            return;
        }
        Priority priority = (Priority) priorityCombo.getSelectedItem();
        taskManager.addTask(title, "", priority, null);
        titleField.setText("");
        refreshTable();
    }

    private void markSelectedCompleted() {
        int row = taskTable.getSelectedRow();
        if (row == -1) {
            JOptionPane.showMessageDialog(this, "Select a task row first.");
            return;
        }
        int id = (int) tableModel.getValueAt(row, 0);
        taskManager.markTaskCompleted(id);
        refreshTable();
    }

    private void deleteSelectedTask() {
        int row = taskTable.getSelectedRow();
        if (row == -1) {
            JOptionPane.showMessageDialog(this, "Select a task row first.");
            return;
        }
        int id = (int) tableModel.getValueAt(row, 0);
        taskManager.deleteTask(id);
        refreshTable();
    }

    private void refreshTable() {
        tableModel.setRowCount(0);
        String filter = (String) filterCombo.getSelectedItem();
        List<Task> items;
        if ("Pending Tasks".equals(filter)) {
            items = taskManager.getPendingTasks();
        } else if ("Completed Tasks".equals(filter)) {
            items = taskManager.getCompletedTasks();
        } else {
            items = taskManager.getAllTasks();
        }
        for (Task task : items) {
            tableModel.addRow(new Object[]{
                    task.getId(),
                    task.getTitle(),
                    task.getPriority().getLabel(),
                    task.getStatusLabel()
            });
        }
    }

    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> new TodoSwingApp().setVisible(true));
    }
}
