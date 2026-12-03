/**
 * Data Service
 * Handles all data persistence operations using JSON file storage
 */

const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DATA_FILE = path.resolve(process.cwd(), 'data', 'issues.json');

class DataService {
  /**
   * Read all issues from storage
   */
  async getAllIssues() {
    try {
      const data = await fs.readFile(DATA_FILE, 'utf8');
      const parsed = JSON.parse(data);
      return parsed.issues || [];
    } catch (error) {
      console.error('[DataService] Error reading issues:', error.message);
      // Return empty array if file doesn't exist or is corrupted
      return [];
    }
  }

  /**
   * Get a single issue by ID
   */
  async getIssueById(id) {
    const issues = await this.getAllIssues();
    return issues.find(issue => issue.id === id);
  }

  /**
   * Save a new issue
   */
  async createIssue(issueData) {
    try {
      const issues = await this.getAllIssues();
      
      const newIssue = {
        id: uuidv4(),
        ...issueData,
        status: issueData.status || 'Pending',
        reportedAt: new Date().toISOString(),
        demo: false,
      };

      issues.push(newIssue);

      await this.saveIssues(issues);
      return newIssue;
    } catch (error) {
      console.error('[DataService] Error creating issue:', error.message);
      throw new Error('Failed to save issue');
    }
  }

  /**
   * Update an existing issue
   */
  async updateIssue(id, updates) {
    try {
      const issues = await this.getAllIssues();
      const index = issues.findIndex(issue => issue.id === id);

      if (index === -1) {
        throw new Error('Issue not found');
      }

      issues[index] = {
        ...issues[index],
        ...updates,
      };

      await this.saveIssues(issues);
      return issues[index];
    } catch (error) {
      console.error('[DataService] Error updating issue:', error.message);
      throw error;
    }
  }

  /**
   * Delete an issue
   */
  async deleteIssue(id) {
    try {
      const issues = await this.getAllIssues();
      const filtered = issues.filter(issue => issue.id !== id);

      if (filtered.length === issues.length) {
        throw new Error('Issue not found');
      }

      await this.saveIssues(filtered);
      return true;
    } catch (error) {
      console.error('[DataService] Error deleting issue:', error.message);
      throw error;
    }
  }

  /**
   * Get issue statistics
   */
  async getStatistics() {
    const issues = await this.getAllIssues();

    const stats = {
      total: issues.length,
      pending: issues.filter(i => i.status === 'Pending').length,
      inProgress: issues.filter(i => i.status === 'In Progress').length,
      resolved: issues.filter(i => i.status === 'Resolved').length,
      highPriority: issues.filter(i => i.priority === 'High' || i.priority === 'Critical').length,
    };

    // Category distribution
    const categories = {};
    issues.forEach(issue => {
      categories[issue.category] = (categories[issue.category] || 0) + 1;
    });
    stats.categories = categories;

    // Recent issues
    stats.recentIssues = issues
      .sort((a, b) => new Date(b.reportedAt) - new Date(a.reportedAt))
      .slice(0, 5);

    return stats;
  }

  /**
   * Filter issues based on criteria
   */
  async filterIssues(filters = {}) {
    let issues = await this.getAllIssues();

    if (filters.status) {
      issues = issues.filter(i => i.status === filters.status);
    }

    if (filters.priority) {
      issues = issues.filter(i => i.priority === filters.priority);
    }

    if (filters.category) {
      issues = issues.filter(i => i.category === filters.category);
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      issues = issues.filter(i =>
        i.title.toLowerCase().includes(searchLower) ||
        i.description.toLowerCase().includes(searchLower) ||
        i.location.toLowerCase().includes(searchLower)
      );
    }

    // Always return newest first
    issues.sort((a, b) => new Date(b.reportedAt) - new Date(a.reportedAt));

    return issues;
  }

  /**
   * Save issues array to file
   */
  async saveIssues(issues) {
    try {
      const data = {
        issues: issues,
        lastUpdated: new Date().toISOString(),
      };
      await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
    } catch (error) {
      console.error('[DataService] Error saving issues:', error.message);
      throw new Error('Failed to persist data');
    }
  }
}

module.exports = new DataService();
