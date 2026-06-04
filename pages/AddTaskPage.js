// Page Object Model — Add Task (modal dialog)
// URL: https://fwp.daticsai.com/admin/tasks

class AddTaskPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Navigation trigger
    this.addNewTaskButton = page.locator('button:has-text("Add New Task")').first();

    // Modal form fields (scoped inside dialog)
    this.dialog           = page.locator('[role="dialog"]');
    this.taskNameInput    = page.locator('[role="dialog"] #taskName');
    this.assigneeButton   = page.locator('[role="dialog"] button:has-text("Select assignees")');
    this.assigneeSearch   = page.locator('[role="dialog"] input[placeholder="Search admins by name or email..."]');

    // Status buttons — "To-do" is default selected
    this.statusTodo       = page.locator('[role="dialog"] button:has-text("To-do")');
    this.statusInProgress = page.locator('[role="dialog"] button:has-text("In Progress")');
    this.statusCompleted  = page.locator('[role="dialog"] button:has-text("Completed")');

    // Submit / Cancel
    this.createTaskButton = page.locator('[role="dialog"] button:has-text("Create Task")');
    this.cancelButton     = page.locator('[role="dialog"] button:has-text("Cancel")');
  }

  /** Navigate to Task Management page */
  async navigateToTasks() {
    await this.page.locator('a[href="/admin/tasks"]').first().click();
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(500);
  }

  /** Open the Add New Task modal */
  async openAddTaskModal() {
    await this.addNewTaskButton.click();
    await this.dialog.waitFor({ state: 'visible' });
    await this.page.waitForTimeout(400);
  }

  /**
   * Select an assignee by searching their name
   * The dropdown renders inline inside the dialog (not a Radix portal)
   * @param {string} assigneeName  — name to search and select
   */
  async selectAssignee(assigneeName) {
    // Open the assignee dropdown
    await this.assigneeButton.click();
    await this.assigneeSearch.waitFor({ state: 'visible' });

    // Type to filter
    await this.assigneeSearch.fill(assigneeName);
    await this.page.waitForTimeout(500);

    // Click the matching assignee button inside the scrollable list
    const assigneeOption = this.page.locator(
      `[role="dialog"] div.max-h-40 button:has-text("${assigneeName}")`
    ).first();
    await assigneeOption.click();
    await this.page.waitForTimeout(300);

    // Close the dropdown by clicking outside (on the task name field)
    await this.taskNameInput.click();
    await this.page.waitForTimeout(300);
  }

  /**
   * Select a status button
   * @param {'To-do' | 'In Progress' | 'Completed'} status
   */
  async selectStatus(status) {
    const statusMap = {
      'To-do'      : this.statusTodo,
      'In Progress': this.statusInProgress,
      'Completed'  : this.statusCompleted,
    };
    await statusMap[status].click();
    await this.page.waitForTimeout(200);
  }

  /** Fill all mandatory fields */
  async fillForm({ taskName, assignee, status }) {
    await this.taskNameInput.fill(taskName);
    await this.selectAssignee(assignee);
    await this.selectStatus(status);
  }

  /** Click Create Task */
  async submit() {
    await this.createTaskButton.click();
    await this.page.waitForLoadState('networkidle');
  }
}

module.exports = { AddTaskPage };
