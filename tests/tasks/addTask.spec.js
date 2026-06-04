// ============================================================
// Test Suite  : Task Management Module
// Module      : Add Task
// Test Type   : Positive Test Case
// URL         : https://fwp.daticsai.com/admin/tasks
// ============================================================

require('dotenv').config();
const { test, expect } = require('@playwright/test');
const { AddTaskPage } = require('../../pages/AddTaskPage');

// ── Test Data ────────────────────────────────────────────────
const TASK_DATA = {
  taskName : 'scrip run task',
  assignee : 'research analyst',
  status   : 'To-do',
};

// ── Suite ────────────────────────────────────────────────────
test.describe('Task Management Module — Add Task (Positive Flow)', () => {

  // Reuse the authenticated session and navigate to home page
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  // ──────────────────────────────────────────────────────────
  // TC-TASK-001: Add a new task with all mandatory fields
  // ──────────────────────────────────────────────────────────
  test('TC-TASK-001: Should add a new task successfully with mandatory fields', async ({ page }) => {
    const taskPage = new AddTaskPage(page);

    // ── Navigate ──────────────────────────────────────────────
    await test.step('Navigate to Task Management page', async () => {
      await taskPage.navigateToTasks();
      await expect(page).toHaveURL(/\/admin\/tasks/i);
      console.log('✅ Navigated to Task Management page');
    });

    // ── Open Modal ────────────────────────────────────────────
    await test.step('Open Add New Task modal', async () => {
      await taskPage.openAddTaskModal();
      await expect(taskPage.dialog).toBeVisible();
      console.log('✅ Add New Task modal opened');
    });

    // ── Fill Form ─────────────────────────────────────────────
    await test.step('Fill all mandatory fields', async () => {
      await taskPage.fillForm({
        taskName : TASK_DATA.taskName,
        assignee : TASK_DATA.assignee,
        status   : TASK_DATA.status,
      });

      // Assertions
      await expect(taskPage.taskNameInput).toHaveValue(TASK_DATA.taskName);

      console.log(`✅ Task Name : "${TASK_DATA.taskName}"`);
      console.log(`✅ Assignee  : "${TASK_DATA.assignee}"`);
      console.log(`✅ Status    : "${TASK_DATA.status}"`);
    });

    // ── Submit ────────────────────────────────────────────────
    await test.step('Click Create Task and verify success', async () => {
      await expect(taskPage.createTaskButton).toBeVisible();
      await taskPage.submit();

      // Modal should close after successful task creation
      await expect(taskPage.dialog).not.toBeVisible({ timeout: 10000 });

      console.log(`✅ TC-TASK-001 PASSED — Task created successfully. URL: ${page.url()}`);
    });
  });
});
