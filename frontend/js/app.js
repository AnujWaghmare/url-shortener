class URLShortener {
    constructor() {
        this.apiBase = 'http://localhost:8000';
        this.currentShortCode = null;
        this.urlHistory = JSON.parse(localStorage.getItem('urlHistory') || '[]');
        this.init();
    }

    init() {
        this.bindEvents();
        this.setupValidation();
        this.setupTabs();
    }

    bindEvents() {
        document.getElementById('shortenForm').addEventListener('submit', (e) => this.handleSubmit(e));
        document.getElementById('copyBtn').addEventListener('click', () => this.copyToClipboard());
        document.getElementById('analyticsBtn').addEventListener('click', () => this.switchToAnalytics());
        document.getElementById('originalUrl').addEventListener('input', (e) => this.validateUrl(e.target.value));
        
        // Analytics page events
        const refreshBtn = document.getElementById('refreshAnalytics');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => this.loadAnalytics());
        }
        
        const copyAnalyticsBtn = document.getElementById('copyAnalyticsUrl');
        if (copyAnalyticsBtn) {
            copyAnalyticsBtn.addEventListener('click', () => this.copyAnalyticsUrl());
        }
    }

    setupTabs() {
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                const tabName = item.dataset.tab;
                this.switchTab(tabName);
            });
        });
    }

    switchTab(tabName) {
        // Update nav items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tabName}Tab`).classList.add('active');
        
        // Load content based on tab
        if (tabName === 'analytics') {
            this.loadAnalyticsTab();
        } else if (tabName === 'history') {
            this.loadHistoryTab();
        }
    }

    setupValidation() {
        const urlInput = document.getElementById('originalUrl');
        urlInput.addEventListener('blur', () => this.validateUrl(urlInput.value));
    }

    validateUrl(url) {
        const validation = document.getElementById('urlValidation');
        const urlPattern = /^https?:\/\/.+\..+/;
        
        if (!url) {
            validation.textContent = '';
            validation.className = 'validation-msg';
            return false;
        }
        
        if (urlPattern.test(url)) {
            validation.textContent = '✓ Valid URL';
            validation.className = 'validation-msg success';
            return true;
        } else {
            validation.textContent = '✗ Please enter a valid URL (http:// or https://)';
            validation.className = 'validation-msg error';
            return false;
        }
    }

    async handleSubmit(e) {
        e.preventDefault();
        
        const originalUrl = document.getElementById('originalUrl').value;
        const customAlias = document.getElementById('customAlias').value;
        const expiryHours = document.getElementById('expiryHours').value;
        
        if (!this.validateUrl(originalUrl)) {
            this.showToast('Please enter a valid URL', 'error');
            return;
        }

        this.setLoading(true);
        
        try {
            const payload = { original_url: originalUrl };
            if (customAlias) payload.custom_alias = customAlias;
            if (expiryHours) payload.expires_hours = parseInt(expiryHours);

            const response = await fetch(`${this.apiBase}/api/shorten`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.detail || 'Failed to shorten URL');
            }

            const data = await response.json();
            this.displayResult(data);
            this.showToast('URL shortened successfully!', 'success');
            
        } catch (error) {
            this.showToast(error.message, 'error');
        } finally {
            this.setLoading(false);
        }
    }

    displayResult(data) {
        this.currentShortCode = data.short_code;
        
        document.getElementById('shortUrl').value = data.short_url;
        document.getElementById('clickCount').textContent = data.clicks;
        document.getElementById('resultSection').style.display = 'block';
        
        // Save to history
        this.saveToHistory(data);
    }
    
    saveToHistory(data) {
        const historyItem = {
            shortCode: data.short_code,
            originalUrl: data.original_url,
            shortUrl: data.short_url,
            clicks: data.clicks,
            createdAt: data.created_at || new Date().toISOString(),
            timestamp: Date.now()
        };
        
        // Remove existing entry if exists
        this.urlHistory = this.urlHistory.filter(item => item.shortCode !== data.short_code);
        
        // Add to beginning
        this.urlHistory.unshift(historyItem);
        
        // Keep only last 50 items
        this.urlHistory = this.urlHistory.slice(0, 50);
        
        // Save to localStorage
        localStorage.setItem('urlHistory', JSON.stringify(this.urlHistory));
    }

    async copyToClipboard() {
        const shortUrl = document.getElementById('shortUrl').value;
        
        try {
            await navigator.clipboard.writeText(shortUrl);
            this.showToast('URL copied to clipboard!', 'success');
        } catch (error) {
            // Fallback for older browsers
            const input = document.getElementById('shortUrl');
            input.select();
            document.execCommand('copy');
            this.showToast('URL copied to clipboard!', 'success');
        }
    }

    switchToAnalytics() {
        this.switchTab('analytics');
    }
    
    loadAnalyticsTab() {
        if (!this.currentShortCode && this.urlHistory.length > 0) {
            this.currentShortCode = this.urlHistory[0].shortCode;
        }
        
        if (!this.currentShortCode) {
            this.showAnalyticsEmpty();
            return;
        }
        
        this.loadAnalytics();
    }
    
    showAnalyticsEmpty() {
        document.getElementById('analyticsEmpty').style.display = 'block';
        document.getElementById('analyticsContent').style.display = 'none';
    }
    
    showAnalyticsContent() {
        document.getElementById('analyticsEmpty').style.display = 'none';
        document.getElementById('analyticsContent').style.display = 'block';
    }

    async loadAnalytics() {
        if (!this.currentShortCode) return;
        
        try {
            const response = await fetch(`${this.apiBase}/api/analytics/${this.currentShortCode}`);
            
            if (!response.ok) {
                throw new Error('Failed to fetch analytics');
            }
            
            const data = await response.json();
            this.displayAnalytics(data);
            
        } catch (error) {
            this.showToast(error.message, 'error');
        }
    }
    
    loadHistoryTab() {
        const historyContainer = document.querySelector('#historyTab .card-body');
        
        if (this.urlHistory.length === 0) {
            historyContainer.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">
                        <span class="material-icons">history</span>
                    </div>
                    <h3>No History Available</h3>
                    <p>URLs you create will appear here for easy access</p>
                </div>
            `;
            return;
        }
        
        const historyHTML = this.urlHistory.map(item => `
            <div class="history-item" data-short-code="${item.shortCode}">
                <div class="history-content">
                    <div class="history-header">
                        <div class="history-urls">
                            <div class="short-url">
                                <span class="material-icons">link</span>
                                <span>${item.shortUrl}</span>
                            </div>
                            <div class="original-url">
                                <span class="material-icons">open_in_new</span>
                                <a href="${item.originalUrl}" target="_blank">${item.originalUrl}</a>
                            </div>
                        </div>
                        <div class="history-stats">
                            <span class="clicks">
                                <span class="material-icons">mouse</span>
                                ${item.clicks} clicks
                            </span>
                            <span class="date">${new Date(item.createdAt).toLocaleDateString()}</span>
                        </div>
                    </div>
                </div>
                <div class="history-actions">
                    <button class="btn-icon" onclick="app.copyHistoryUrl('${item.shortUrl}')" title="Copy">
                        <span class="material-icons">content_copy</span>
                    </button>
                    <button class="btn-icon" onclick="app.viewHistoryAnalytics('${item.shortCode}')" title="Analytics">
                        <span class="material-icons">analytics</span>
                    </button>
                </div>
            </div>
        `).join('');
        
        historyContainer.innerHTML = historyHTML;
    }
    
    async copyHistoryUrl(url) {
        try {
            await navigator.clipboard.writeText(url);
            this.showToast('URL copied to clipboard!', 'success');
        } catch (error) {
            this.showToast('Failed to copy URL', 'error');
        }
    }
    
    viewHistoryAnalytics(shortCode) {
        this.currentShortCode = shortCode;
        this.switchTab('analytics');
    }

    displayAnalytics(data) {
        this.showAnalyticsContent();
        
        // Update stats
        document.getElementById('totalClicks').textContent = data.clicks;
        document.getElementById('createdDate').textContent = new Date(data.created_at).toLocaleDateString();
        document.getElementById('urlStatus').textContent = data.is_active ? 'Active' : 'Expired';
        
        // Update URLs
        document.getElementById('analyticsShortUrl').textContent = `${window.location.origin}/r/${data.short_code}`;
        document.getElementById('originalUrlLink').href = data.original_url;
        document.getElementById('originalUrlLink').textContent = data.original_url;
        
        // Update status icon and color
        const statusElement = document.getElementById('urlStatus');
        const statusIcon = document.getElementById('statusIcon');
        
        if (data.is_active) {
            statusElement.style.color = '#059669';
            statusIcon.textContent = 'check_circle';
            statusIcon.style.color = '#059669';
        } else {
            statusElement.style.color = '#dc2626';
            statusIcon.textContent = 'cancel';
            statusIcon.style.color = '#dc2626';
        }
    }
    
    async copyAnalyticsUrl() {
        const shortUrl = document.getElementById('analyticsShortUrl').textContent;
        
        try {
            await navigator.clipboard.writeText(shortUrl);
            this.showToast('URL copied to clipboard!', 'success');
        } catch (error) {
            this.showToast('Failed to copy URL', 'error');
        }
    }

    setLoading(loading) {
        const submitBtn = document.getElementById('submitBtn');
        const btnText = submitBtn.querySelector('.btn-text');
        const loader = document.getElementById('loader');
        
        if (loading) {
            submitBtn.disabled = true;
            btnText.textContent = 'Generating...';
            loader.style.display = 'block';
        } else {
            submitBtn.disabled = false;
            btnText.textContent = 'Generate Short URL';
            loader.style.display = 'none';
        }
    }

    showToast(text, type) {
        const toast = document.getElementById('toast');
        const icon = toast.querySelector('.toast-icon');
        const message = toast.querySelector('.toast-message');
        
        // Set icon based on type
        icon.textContent = type === 'success' ? 'check_circle' : 'error';
        message.textContent = text;
        
        toast.className = `toast ${type}`;
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
}

// Initialize the application
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new URLShortener();
});