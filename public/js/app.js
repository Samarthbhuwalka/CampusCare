/**
 * CampusCare — Frontend Application Logic
 * Handles all client-side interactions and API calls
 */

// ═══════════════════════════════════════════
// STATE MANAGEMENT
// ═══════════════════════════════════════════
const state = {
  currentPage: 'dashboard',
  allIssues: [],
  filteredIssues: [],
  stats: null,
  selectedIssue: null,
  uploadedImage: null,
  analysisResult: null,
  isApiConfigured: false,
};

// ═══════════════════════════════════════════
// INITIALIZATION
// ═══════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  initializeApp();
});

async function initializeApp() {
  setupNavigation();
  setupMobileMenu();
  setupImageUpload();
  checkApiStatus();
  loadDashboard();
}

// ═══════════════════════════════════════════
// NAVIGATION
// ═══════════════════════════════════════════
function setupNavigation() {
  const navItems = document.querySelectorAll('.nav-item[data-page]');
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const page = item.dataset.page;
      navigateTo(page);
    });
  });
}

function navigateTo(pageName) {
  // Update active nav item
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
  });
  const activeNav = document.querySelector(`.nav-item[data-page="${pageName}"]`);
  if (activeNav) {
    activeNav.classList.add('active');
  }

  // Hide all pages
  document.querySelectorAll('.page').forEach(page => {
    page.classList.remove('active');
  });

  // Show selected page
  const targetPage = document.getElementById(`page-${pageName}`);
  if (targetPage) {
    targetPage.classList.add('active');
    state.currentPage = pageName;

    // Update page title
    const titles = {
      dashboard: 'Dashboard',
      report: 'Report Issue',
      issues: 'All Issues',
      resolve: 'Resolution Hub',
      assistant: 'AI Assistant',
    };
    document.getElementById('pageTitle').textContent = titles[pageName] || 'CampusCare';

    // Load page-specific data
    loadPageData(pageName);

    // Close mobile menu if open
    const sidebar = document.getElementById('sidebar');
    if (sidebar.classList.contains('mobile-open')) {
      sidebar.classList.remove('mobile-open');
    }
  }
}

async function loadPageData(pageName) {
  switch (pageName) {
    case 'dashboard':
      await loadDashboard();
      break;
    case 'issues':
      await loadAllIssues();
      break;
    case 'resolve':
      await loadResolutionHub();
      break;
    case 'assistant':
      await loadAssistantContext();
      break;
  }
}

function setupMobileMenu() {
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const sidebar = document.getElementById('sidebar');

  mobileMenuBtn.addEventListener('click', () => {
    sidebar.classList.toggle('mobile-open');
  });

  // Close sidebar when clicking outside on mobile
  document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768) {
      if (!sidebar.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
        sidebar.classList.remove('mobile-open');
      }
    }
  });
}

// ═══════════════════════════════════════════
// API STATUS CHECK
// ═══════════════════════════════════════════
async function checkApiStatus() {
  const icon = document.getElementById('apiStatusIcon');
  const text = document.getElementById('apiStatusText');

  try {
    const response = await fetch('/api/issues/stats');
    const data = await response.json();

    if (data.success) {
      // Try a test analysis to check if API key is configured
      state.isApiConfigured = true;
      icon.style.color = '#10b981';
      text.textContent = 'API Ready';
    } else {
      throw new Error('API check failed');
    }
  } catch (error) {
    state.isApiConfigured = false;
    icon.style.color = '#f59e0b';
    text.textContent = 'API Not Configured';
    console.warn('[API Status] Gemini API may not be configured');
  }
}

// ═══════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════
async function loadDashboard() {
  try {
    // Load statistics
    const statsResponse = await fetch('/api/issues/stats');
    const statsData = await statsResponse.json();

    if (statsData.success) {
      state.stats = statsData.stats;
      renderStatCards(statsData.stats);
      renderRecentIssues(statsData.stats.recentIssues);
      renderCategoryChart(statsData.stats.categories);
    }
  } catch (error) {
    console.error('[Dashboard] Load error:', error);
    showToast('Failed to load dashboard data', 'error');
  }
}

function renderStatCards(stats) {
  document.getElementById('stat-total').textContent = stats.total;
  document.getElementById('stat-pending').textContent = stats.pending;
  document.getElementById('stat-inprogress').textContent = stats.inProgress;
  document.getElementById('stat-resolved').textContent = stats.resolved;
  document.getElementById('stat-high').textContent = stats.highPriority;

  // Remove loading state
  document.querySelectorAll('.stat-card').forEach(card => {
    card.classList.remove('loading');
  });
}

function renderRecentIssues(issues) {
  const container = document.getElementById('recentIssuesList');

  if (!issues || issues.length === 0) {
    container.innerHTML = '<p style="color: var(--slate-400); text-align: center; padding: 2rem;">No issues reported yet</p>';
    return;
  }

  container.innerHTML = issues.map(issue => `
    <div class="recent-issue-item" onclick="viewIssueDetails('${issue.id}')">
      <img 
        src="${issue.imagePath || '/images/placeholder.svg'}" 
        alt="${issue.title}"
        class="issue-thumbnail"
        onerror="this.onerror=null;this.src='/images/placeholder.svg'"
      />
      <div class="issue-info">
        <div class="issue-title">${escapeHtml(issue.title)}</div>
        <div class="issue-meta">
          <i class="fas fa-location-dot"></i> ${escapeHtml(issue.location)}
        </div>
      </div>
      <div class="priority-badge ${issue.priority.toLowerCase()}">
        ${issue.priority}
      </div>
    </div>
  `).join('');
}

function renderCategoryChart(categories) {
  const container = document.getElementById('categoryChart');

  if (!categories || Object.keys(categories).length === 0) {
    container.innerHTML = '<p style="color: var(--slate-400); text-align: center; padding: 2rem;">No category data available</p>';
    return;
  }

  const categoryIcons = {
    'Plumbing': 'fa-faucet-drip',
    'Electrical': 'fa-bolt',
    'Furniture': 'fa-couch',
    'Sanitation': 'fa-trash-can',
    'Infrastructure': 'fa-road',
    'Safety': 'fa-shield-halved',
    'Other': 'fa-circle-question',
  };

  container.innerHTML = Object.entries(categories)
    .sort((a, b) => b[1] - a[1])
    .map(([category, count]) => `
      <div class="category-item">
        <div class="category-left">
          <div class="category-icon">
            <i class="fas ${categoryIcons[category] || 'fa-circle'}"></i>
          </div>
          <span class="category-label">${category}</span>
        </div>
        <span class="category-count">${count}</span>
      </div>
    `).join('');
}

// ═══════════════════════════════════════════
// IMAGE UPLOAD
// ═══════════════════════════════════════════
function setupImageUpload() {
  const imageInput = document.getElementById('imageInput');
  const uploadZone = document.getElementById('uploadZone');
  const uploadPlaceholder = document.getElementById('uploadPlaceholder');
  const imagePreviewWrapper = document.getElementById('imagePreviewWrapper');
  const imagePreview = document.getElementById('imagePreview');
  const analyzeBtn = document.getElementById('analyzeBtn');

  // Click to upload
  uploadZone.addEventListener('click', (e) => {
    if (!e.target.closest('button')) {
      imageInput.click();
    }
  });

  // Drag and drop
  uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadZone.style.borderColor = 'var(--primary-500)';
  });

  uploadZone.addEventListener('dragleave', () => {
    uploadZone.style.borderColor = '';
  });

  uploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadZone.style.borderColor = '';
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleImageFile(files[0]);
    }
  });

  // File input change
  imageInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      handleImageFile(file);
    }
  });

  function handleImageFile(file) {
    // Validate file type
    if (!file.type.startsWith('image/')) {
      showToast('Please select an image file', 'error');
      return;
    }

    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      showToast('Image size must be less than 10MB', 'error');
      return;
    }

    // Store file
    state.uploadedImage = file;

    // Preview image
    const reader = new FileReader();
    reader.onload = (e) => {
      imagePreview.src = e.target.result;
      uploadPlaceholder.style.display = 'none';
      imagePreviewWrapper.classList.remove('hidden');
      analyzeBtn.disabled = false;
    };
    reader.readAsDataURL(file);
  }
}

function clearImage() {
  state.uploadedImage = null;
  document.getElementById('imageInput').value = '';
  document.getElementById('imagePreview').src = '';
  document.getElementById('uploadPlaceholder').style.display = 'block';
  document.getElementById('imagePreviewWrapper').classList.add('hidden');
  document.getElementById('analyzeBtn').disabled = true;
  document.getElementById('analysisResult').classList.add('hidden');
  document.getElementById('analysisLoading').classList.add('hidden');
}

// ═══════════════════════════════════════════
// REPORT SUBMISSION & AI ANALYSIS
// ═══════════════════════════════════════════
async function submitReport(event) {
  event.preventDefault();

  if (!state.uploadedImage) {
    showToast('Please upload an image first', 'error');
    return;
  }

  const description = document.getElementById('reportDescription').value.trim();
  const location = document.getElementById('reportLocation').value;

  if (!location) {
    showToast('Please select a location', 'error');
    return;
  }

  // Show loading state
  document.getElementById('analysisLoading').classList.remove('hidden');
  document.getElementById('analysisResult').classList.add('hidden');

  // Animate loading steps
  animateLoadingSteps();

  try {
    // Create form data
    const formData = new FormData();
    formData.append('image', state.uploadedImage);
    formData.append('description', description);

    // Call AI analysis API
    const response = await fetch('/api/analyze', {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();

    // Hide loading
    document.getElementById('analysisLoading').classList.add('hidden');

    if (data.success) {
      state.analysisResult = {
        ...data.analysis,
        imagePath: data.imagePath,
        location: location,
        reportedBy: document.getElementById('reporterName').value.trim() || 'Anonymous',
      };

      displayAnalysisResult(state.analysisResult);
      showToast('AI analysis complete!', 'success');
    } else {
      throw new Error(data.error || 'Analysis failed');
    }

  } catch (error) {
    document.getElementById('analysisLoading').classList.add('hidden');
    console.error('[Report] Analysis error:', error);
    showToast(error.message || 'Failed to analyze image. Please check your API configuration.', 'error');
  }
}

function animateLoadingSteps() {
  const steps = ['step1', 'step2', 'step3'];
  let currentStep = 0;

  const interval = setInterval(() => {
    if (currentStep < steps.length) {
      document.getElementById(steps[currentStep]).classList.add('active');
      currentStep++;
    } else {
      clearInterval(interval);
    }
  }, 800);
}

function displayAnalysisResult(analysis) {
  const resultContainer = document.getElementById('analysisResult');

  resultContainer.innerHTML = `
    <div class="analysis-card">
      <div class="analysis-header">
        <div class="analysis-success-icon">
          <i class="fas fa-check"></i>
        </div>
        <div class="analysis-header-text">
          <h3>Analysis Complete</h3>
          <p>Gemini AI has analyzed your photo and generated a structured report</p>
        </div>
      </div>

      <div class="analysis-body">
        <div class="analysis-preview">
          <img src="${analysis.imagePath}" alt="Analyzed issue" class="analysis-image" onerror="this.onerror=null;this.src='/images/placeholder.svg'" />
          <div class="analysis-fields">
            <div class="analysis-field">
              <div class="field-icon"><i class="fas fa-heading"></i></div>
              <div class="field-content">
                <div class="field-label">Title</div>
                <div class="field-value">${escapeHtml(analysis.title)}</div>
              </div>
            </div>

            <div class="analysis-field">
              <div class="field-icon"><i class="fas fa-tags"></i></div>
              <div class="field-content">
                <div class="field-label">Category</div>
                <div class="field-value">${escapeHtml(analysis.category)}</div>
              </div>
            </div>

            <div class="analysis-field">
              <div class="field-icon"><i class="fas fa-flag"></i></div>
              <div class="field-content">
                <div class="field-label">Priority</div>
                <div class="field-value">
                  <span class="priority-badge ${analysis.priority.toLowerCase()}">${analysis.priority}</span>
                </div>
              </div>
            </div>

            <div class="analysis-field">
              <div class="field-icon"><i class="fas fa-building"></i></div>
              <div class="field-content">
                <div class="field-label">Department</div>
                <div class="field-value">${escapeHtml(analysis.department)}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="analysis-field">
          <div class="field-icon"><i class="fas fa-align-left"></i></div>
          <div class="field-content">
            <div class="field-label">AI Description</div>
            <div class="field-value">${escapeHtml(analysis.description)}</div>
          </div>
        </div>

        <div class="analysis-field">
          <div class="field-icon"><i class="fas fa-wrench"></i></div>
          <div class="field-content">
            <div class="field-label">Recommended Action</div>
            <div class="field-value">${escapeHtml(analysis.recommended_action)}</div>
          </div>
        </div>

        <div class="analysis-field">
          <div class="field-icon"><i class="fas fa-lightbulb"></i></div>
          <div class="field-content">
            <div class="field-label">Reasoning</div>
            <div class="field-value">${escapeHtml(analysis.reason)}</div>
          </div>
        </div>

        <div class="analysis-actions">
          <button class="btn btn-primary btn-large" onclick="confirmAndSaveIssue()">
            <i class="fas fa-check"></i>
            <span>Confirm & Submit Report</span>
          </button>
          <button class="btn btn-secondary" onclick="clearAnalysis()">
            <i class="fas fa-rotate-left"></i>
            <span>Analyze Different Image</span>
          </button>
        </div>
      </div>
    </div>
  `;

  resultContainer.classList.remove('hidden');

  // Scroll to result
  resultContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function confirmAndSaveIssue() {
  if (!state.analysisResult) return;

  try {
    const response = await fetch('/api/issues', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state.analysisResult),
    });

    const data = await response.json();

    if (data.success) {
      showToast('Issue reported successfully!', 'success');
      
      // Reset form
      document.getElementById('reportForm').reset();
      clearImage();
      
      // Navigate to issues page
      setTimeout(() => {
        navigateTo('issues');
      }, 1500);
    } else {
      throw new Error(data.error || 'Failed to save issue');
    }
  } catch (error) {
    console.error('[Report] Save error:', error);
    showToast(error.message || 'Failed to save report', 'error');
  }
}

function clearAnalysis() {
  clearImage();
  document.getElementById('reportForm').reset();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ═══════════════════════════════════════════
// ISSUES LIST
// ═══════════════════════════════════════════
async function loadAllIssues() {
  try {
    const response = await fetch('/api/issues');
    const data = await response.json();

    if (data.success) {
      state.allIssues = data.issues;
      state.filteredIssues = data.issues;
      renderIssuesGrid(state.filteredIssues);
      updateFilterResultsInfo();
    }
  } catch (error) {
    console.error('[Issues] Load error:', error);
    showToast('Failed to load issues', 'error');
  }
}

function renderIssuesGrid(issues) {
  const grid = document.getElementById('issuesGrid');

  if (!issues || issues.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 2rem; color: var(--slate-400);">
        <i class="fas fa-inbox" style="font-size: 4rem; margin-bottom: 1rem; opacity: 0.3;"></i>
        <h3 style="color: var(--white); margin-bottom: 0.5rem;">No Issues Found</h3>
        <p>Try adjusting your filters or report a new issue.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = issues.map(issue => `
    <div class="issue-card" onclick="viewIssueDetails('${issue.id}')">
      <img 
        src="${issue.imagePath || '/images/placeholder.svg'}" 
        alt="${issue.title}"
        class="issue-card-image"
        onerror="this.onerror=null;this.src='/images/placeholder.svg'"
      />
      <div class="issue-card-content">
        <div class="issue-card-header">
          <h4 class="issue-card-title">${escapeHtml(issue.title)}</h4>
          <span class="priority-badge ${issue.priority.toLowerCase()}">${issue.priority}</span>
        </div>
        <p class="issue-card-body">${escapeHtml(issue.description)}</p>
        <div class="issue-card-footer">
          <div>
            <i class="fas fa-location-dot"></i>
            ${escapeHtml(issue.location)}
          </div>
          <span class="status-badge ${issue.status.toLowerCase().replace(' ', '-')}">${issue.status}</span>
        </div>
      </div>
    </div>
  `).join('');
}

function filterIssues() {
  const search = document.getElementById('issueSearch').value.toLowerCase();
  const status = document.getElementById('filterStatus').value;
  const priority = document.getElementById('filterPriority').value;
  const category = document.getElementById('filterCategory').value;

  state.filteredIssues = state.allIssues.filter(issue => {
    const matchesSearch = !search || 
      issue.title.toLowerCase().includes(search) ||
      issue.description.toLowerCase().includes(search) ||
      issue.location.toLowerCase().includes(search);

    const matchesStatus = !status || issue.status === status;
    const matchesPriority = !priority || issue.priority === priority;
    const matchesCategory = !category || issue.category === category;

    return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
  });

  renderIssuesGrid(state.filteredIssues);
  updateFilterResultsInfo();
}

function updateFilterResultsInfo() {
  const info = document.getElementById('filterResultsInfo');
  const total = state.allIssues.length;
  const filtered = state.filteredIssues.length;

  if (filtered === total) {
    info.textContent = `Showing all ${total} issues`;
  } else {
    info.textContent = `Showing ${filtered} of ${total} issues`;
  }
}

function clearFilters() {
  document.getElementById('issueSearch').value = '';
  document.getElementById('filterStatus').value = '';
  document.getElementById('filterPriority').value = '';
  document.getElementById('filterCategory').value = '';
  filterIssues();
}

// ═══════════════════════════════════════════
// ISSUE DETAILS MODAL
// ═══════════════════════════════════════════
async function viewIssueDetails(issueId) {
  try {
    const response = await fetch(`/api/issues/${issueId}`);
    const data = await response.json();

    if (data.success) {
      displayIssueModal(data.issue);
    }
  } catch (error) {
    console.error('[Issue Details] Load error:', error);
    showToast('Failed to load issue details', 'error');
  }
}

function displayIssueModal(issue) {
  const modal = document.getElementById('issueModal');
  const modalBody = document.getElementById('modalBody');

  const reportedDate = new Date(issue.reportedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  let resolutionSection = '';
  if (issue.status === 'Resolved' && issue.resolutionImagePath) {
    resolutionSection = `
      <div class="before-after-grid" style="margin-top: 2rem;">
        <div class="comparison-panel">
          <h4>Before</h4>
          <img src="${issue.imagePath}" alt="Before" onerror="this.onerror=null;this.src='/images/placeholder.svg'" />
        </div>
        <div class="comparison-panel">
          <h4>After Resolution</h4>
          <img src="${issue.resolutionImagePath}" alt="After" onerror="this.onerror=null;this.src='/images/placeholder.svg'" />
        </div>
      </div>
    `;
  }

  modalBody.innerHTML = `
    <div class="analysis-preview">
      <img src="${issue.imagePath || '/images/placeholder.svg'}" alt="${issue.title}" class="analysis-image" onerror="this.onerror=null;this.src='/images/placeholder.svg'" />
      <div class="analysis-fields">
        <div class="analysis-field">
          <div class="field-icon"><i class="fas fa-tags"></i></div>
          <div class="field-content">
            <div class="field-label">Category</div>
            <div class="field-value">${escapeHtml(issue.category)}</div>
          </div>
        </div>

        <div class="analysis-field">
          <div class="field-icon"><i class="fas fa-flag"></i></div>
          <div class="field-content">
            <div class="field-label">Priority</div>
            <div class="field-value">
              <span class="priority-badge ${issue.priority.toLowerCase()}">${issue.priority}</span>
            </div>
          </div>
        </div>

        <div class="analysis-field">
          <div class="field-icon"><i class="fas fa-circle-info"></i></div>
          <div class="field-content">
            <div class="field-label">Status</div>
            <div class="field-value">
              <span class="status-badge ${issue.status.toLowerCase().replace(' ', '-')}">${issue.status}</span>
            </div>
          </div>
        </div>

        <div class="analysis-field">
          <div class="field-icon"><i class="fas fa-building"></i></div>
          <div class="field-content">
            <div class="field-label">Department</div>
            <div class="field-value">${escapeHtml(issue.department)}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="analysis-field" style="margin-top: 1.5rem;">
      <div class="field-icon"><i class="fas fa-align-left"></i></div>
      <div class="field-content">
        <div class="field-label">Description</div>
        <div class="field-value">${escapeHtml(issue.description)}</div>
      </div>
    </div>

    <div class="analysis-field">
      <div class="field-icon"><i class="fas fa-wrench"></i></div>
      <div class="field-content">
        <div class="field-label">Recommended Action</div>
        <div class="field-value">${escapeHtml(issue.recommended_action || 'N/A')}</div>
      </div>
    </div>

    <div class="analysis-field">
      <div class="field-icon"><i class="fas fa-location-dot"></i></div>
      <div class="field-content">
        <div class="field-label">Location</div>
        <div class="field-value">${escapeHtml(issue.location)}</div>
      </div>
    </div>

    <div class="analysis-field">
      <div class="field-icon"><i class="fas fa-user"></i></div>
      <div class="field-content">
        <div class="field-label">Reported By</div>
        <div class="field-value">${escapeHtml(issue.reportedBy || 'Anonymous')}</div>
      </div>
    </div>

    <div class="analysis-field">
      <div class="field-icon"><i class="fas fa-clock"></i></div>
      <div class="field-content">
        <div class="field-label">Reported At</div>
        <div class="field-value">${reportedDate}</div>
      </div>
    </div>

    ${resolutionSection}

    <div class="analysis-actions" style="margin-top: 2rem;">
      ${issue.status !== 'Resolved' ? `
        <button class="btn btn-primary" onclick="updateIssueStatus('${issue.id}', 'In Progress')">
          <i class="fas fa-wrench"></i> Mark In Progress
        </button>
        <button class="btn btn-primary" onclick="updateIssueStatus('${issue.id}', 'Resolved')">
          <i class="fas fa-check"></i> Mark Resolved
        </button>
      ` : ''}
      <button class="btn btn-secondary" onclick="closeModal()">
        <i class="fas fa-xmark"></i> Close
      </button>
    </div>
  `;

  document.getElementById('modalTitle').textContent = issue.title;
  modal.classList.remove('hidden');
}

async function updateIssueStatus(issueId, newStatus) {
  try {
    const response = await fetch(`/api/issues/${issueId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    });

    const data = await response.json();

    if (data.success) {
      showToast(`Issue marked as ${newStatus}`, 'success');
      closeModal();
      await refreshCurrentPage();
    } else {
      throw new Error(data.error);
    }
  } catch (error) {
    console.error('[Issue Status] Update error:', error);
    showToast('Failed to update status', 'error');
  }
}

function closeModal() {
  document.getElementById('issueModal').classList.add('hidden');
}

// ═══════════════════════════════════════════
// RESOLUTION HUB
// ═══════════════════════════════════════════
async function loadResolutionHub() {
  try {
    const response = await fetch('/api/issues?status=Pending,In Progress');
    const data = await response.json();

    if (data.success) {
      const pendingIssues = data.issues.filter(i => i.status !== 'Resolved');
      renderResolutionList(pendingIssues);
      document.getElementById('pendingResolutionCount').textContent = pendingIssues.length;
    }
  } catch (error) {
    console.error('[Resolution] Load error:', error);
  }
}

function renderResolutionList(issues) {
  const container = document.getElementById('resolutionIssueList');

  if (!issues || issues.length === 0) {
    container.innerHTML = '<p style="text-align: center; color: var(--slate-400); padding: 2rem;">All issues resolved! 🎉</p>';
    return;
  }

  container.innerHTML = issues.map(issue => `
    <div class="resolution-item" onclick="selectResolutionIssue('${issue.id}')">
      <div class="issue-card-header">
        <h4 class="issue-card-title" style="font-size: 0.9375rem;">${escapeHtml(issue.title)}</h4>
        <span class="priority-badge ${issue.priority.toLowerCase()}">${issue.priority}</span>
      </div>
      <div class="issue-meta" style="margin-top: 0.5rem;">
        <i class="fas fa-location-dot"></i> ${escapeHtml(issue.location)}
      </div>
    </div>
  `).join('');
}

async function selectResolutionIssue(issueId) {
  try {
    const response = await fetch(`/api/issues/${issueId}`);
    const data = await response.json();

    if (data.success) {
      displayResolutionPanel(data.issue);
      
      // Highlight selected item
      document.querySelectorAll('.resolution-item').forEach(item => {
        item.classList.remove('active');
      });
      event.currentTarget.classList.add('active');
    }
  } catch (error) {
    console.error('[Resolution] Select error:', error);
  }
}

function displayResolutionPanel(issue) {
  const panel = document.getElementById('resolutionPanel');

  panel.innerHTML = `
    <div class="card-header">
      <h3>${escapeHtml(issue.title)}</h3>
      <span class="status-badge ${issue.status.toLowerCase().replace(' ', '-')}">${issue.status}</span>
    </div>
    <div class="card-body">
      <div class="before-after-grid">
        <div class="comparison-panel">
          <h4>Issue Photo</h4>
          <img src="${issue.imagePath}" alt="Issue" onerror="this.onerror=null;this.src='/images/placeholder.svg'" />
        </div>
        <div class="comparison-panel">
          <h4>After Resolution</h4>
          ${issue.resolutionImagePath 
            ? `<img src="${issue.resolutionImagePath}" alt="Resolved" onerror="this.onerror=null;this.src='/images/placeholder.svg'" />`
            : `
              <div style="border: 2px dashed rgba(255,255,255,0.15); border-radius: var(--radius-md); padding: 2rem; text-align: center; color: var(--slate-400);">
                <i class="fas fa-image" style="font-size: 3rem; opacity: 0.3; margin-bottom: 1rem;"></i>
                <p>No resolution photo uploaded yet</p>
              </div>
            `
          }
        </div>
      </div>

      <div style="margin-top: 2rem;">
        <h4 style="font-size: 0.9375rem; font-weight: 700; color: var(--white); margin-bottom: 1rem;">
          <i class="fas fa-info-circle" style="color: var(--primary-400);"></i> Issue Details
        </h4>
        <p style="color: var(--slate-300); margin-bottom: 1rem; line-height: 1.6;">${escapeHtml(issue.description)}</p>
        <p style="color: var(--slate-400); font-size: 0.875rem;">
          <i class="fas fa-location-dot"></i> ${escapeHtml(issue.location)}
        </p>
      </div>

      <div style="margin-top: 2rem; padding-top: 2rem; border-top: 1px solid rgba(255,255,255,0.05);">
        <h4 style="font-size: 0.9375rem; font-weight: 700; color: var(--white); margin-bottom: 1rem;">
          <i class="fas fa-wrench" style="color: var(--primary-400);"></i> Resolution Actions
        </h4>
        
        <input type="file" id="resolutionImageInput" accept="image/*" hidden onchange="uploadResolutionImage('${issue.id}')" />
        
        <button class="btn btn-primary upload-resolution-btn" onclick="document.getElementById('resolutionImageInput').click()">
          <i class="fas fa-camera"></i> Upload Resolution Photo
        </button>

        <div style="display: flex; gap: 0.75rem; margin-top: 1rem;">
          <button class="btn btn-secondary" style="flex: 1;" onclick="updateIssueStatus('${issue.id}', 'In Progress')">
            <i class="fas fa-wrench"></i> Mark In Progress
          </button>
          <button class="btn btn-primary" style="flex: 1;" onclick="updateIssueStatus('${issue.id}', 'Resolved')">
            <i class="fas fa-check"></i> Mark Resolved
          </button>
        </div>
      </div>
    </div>
  `;
}

async function uploadResolutionImage(issueId) {
  const fileInput = document.getElementById('resolutionImageInput');
  const file = fileInput.files[0];

  if (!file) return;

  try {
    const formData = new FormData();
    formData.append('resolutionImage', file);

    const response = await fetch(`/api/issues/${issueId}/resolve`, {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();

    if (data.success) {
      showToast('Resolution photo uploaded successfully!', 'success');
      await selectResolutionIssue(issueId);
      await loadResolutionHub();
    } else {
      throw new Error(data.error);
    }
  } catch (error) {
    console.error('[Resolution] Upload error:', error);
    showToast('Failed to upload resolution photo', 'error');
  }
}

// ═══════════════════════════════════════════
// AI ASSISTANT
// ═══════════════════════════════════════════
async function loadAssistantContext() {
  try {
    const response = await fetch('/api/issues/stats');
    const data = await response.json();

    if (data.success) {
      renderContextStats(data.stats);
    }
  } catch (error) {
    console.error('[Assistant] Context load error:', error);
  }
}

function renderContextStats(stats) {
  const container = document.getElementById('contextStats');

  container.innerHTML = `
    <div class="context-stat-item">
      <span>Total Issues:</span>
      <strong>${stats.total}</strong>
    </div>
    <div class="context-stat-item">
      <span>Pending:</span>
      <strong>${stats.pending}</strong>
    </div>
    <div class="context-stat-item">
      <span>In Progress:</span>
      <strong>${stats.inProgress}</strong>
    </div>
    <div class="context-stat-item">
      <span>Resolved:</span>
      <strong>${stats.resolved}</strong>
    </div>
    <div class="context-stat-item">
      <span>High Priority:</span>
      <strong>${stats.highPriority}</strong>
    </div>
  `;
}

function handleChatKey(event) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    sendChatMessage();
  }
}

async function sendChatMessage() {
  const input = document.getElementById('chatInput');
  const message = input.value.trim();

  if (!message) return;

  // Add user message to chat
  addChatMessage(message, 'user');
  input.value = '';

  // Update status
  document.getElementById('chatStatus').textContent = 'Thinking...';

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    });

    const data = await response.json();

    document.getElementById('chatStatus').textContent = 'Ready';

    if (data.success) {
      addChatMessage(data.response, 'ai');
    } else {
      throw new Error(data.error || 'Chat failed');
    }
  } catch (error) {
    console.error('[Chat] Error:', error);
    addChatMessage(`I'm sorry, I encountered an error: ${error.message}. Please ensure the Gemini API is configured.`, 'ai');
    document.getElementById('chatStatus').textContent = 'Error';
  }
}

function sendSuggestedQuestion(button) {
  const question = button.textContent;
  document.getElementById('chatInput').value = question;
  sendChatMessage();
}

function addChatMessage(text, sender) {
  const chatMessages = document.getElementById('chatMessages');

  const messageDiv = document.createElement('div');
  messageDiv.className = `chat-message ${sender}`;

  const avatarDiv = document.createElement('div');
  avatarDiv.className = 'message-avatar';
  avatarDiv.innerHTML = sender === 'ai' 
    ? '<i class="fas fa-robot"></i>' 
    : '<i class="fas fa-user"></i>';

  const bubbleDiv = document.createElement('div');
  bubbleDiv.className = 'message-bubble';
  bubbleDiv.innerHTML = formatChatMessage(text);

  messageDiv.appendChild(avatarDiv);
  messageDiv.appendChild(bubbleDiv);
  chatMessages.appendChild(messageDiv);

  // Scroll to bottom
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function formatChatMessage(text) {
  // Convert markdown-style formatting to HTML
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n- /g, '</p><ul><li>')
    .replace(/\n/g, '<br/>');
}

// ═══════════════════════════════════════════
// UTILITIES
// ═══════════════════════════════════════════
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  const icons = {
    success: 'fa-circle-check',
    error: 'fa-circle-xmark',
    info: 'fa-circle-info',
  };

  toast.innerHTML = `
    <div class="toast-icon">
      <i class="fas ${icons[type] || icons.info}"></i>
    </div>
    <div class="toast-message">${escapeHtml(message)}</div>
  `;

  container.appendChild(toast);

  // Auto-remove after 4 seconds
  setTimeout(() => {
    toast.style.animation = 'slideOutRight 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

async function refreshCurrentPage() {
  await loadPageData(state.currentPage);
  showToast('Data refreshed', 'success');
}

// Make functions globally accessible
window.navigateTo = navigateTo;
window.refreshCurrentPage = refreshCurrentPage;
window.submitReport = submitReport;
window.clearImage = clearImage;
window.clearAnalysis = clearAnalysis;
window.confirmAndSaveIssue = confirmAndSaveIssue;
window.filterIssues = filterIssues;
window.clearFilters = clearFilters;
window.viewIssueDetails = viewIssueDetails;
window.updateIssueStatus = updateIssueStatus;
window.closeModal = closeModal;
window.selectResolutionIssue = selectResolutionIssue;
window.uploadResolutionImage = uploadResolutionImage;
window.sendChatMessage = sendChatMessage;
window.sendSuggestedQuestion = sendSuggestedQuestion;
window.handleChatKey = handleChatKey;
