// 🎯 SIMPLIFIED KEYBOARD SHORTCUTS DEMO
// Teaching: Step 1: Guard Clauses → Step 2: Fallback Values → Step 3: UI Fallback

class SimpleKeyboardApp {
    constructor() {
        this.shortcuts = [];
        this.init();
    }
    
    async init() {
        this.showLoading();
        
        // STEP 3: UI FALLBACK - Always give user something, never break
        try {
            await this.loadData();
            this.render();
        } catch (error) {
            console.log('💥 Complete failure, showing UI fallback');
            document.querySelector('#shortcuts-container').innerHTML = `
                <div>
                    <p>Unable to load data. Please try again later.</p>
                    <button onclick="app.retry()">Retry</button>
                </div>
            `;
            this.hideLoading();
        }
    }
    
    // STEP 1: GUARD CLAUSES - Check before proceeding, fail gracefully
    async loadData() {
        console.log('🔄 Attempting to load data...');
        
        // TRY: Production API first
        const productionData = await this.tryProductionAPI();
        if (productionData) {  // GUARD: Only proceed if we got data
            this.shortcuts = productionData;
            this.dataSource = 'Production Data';
            return;
        }
        
        // FALLBACK: Local backup if production fails
        const backupData = await this.tryBackupData();
        if (backupData) {  // GUARD: Only proceed if backup worked
            this.shortcuts = backupData;
            this.dataSource = 'Fallback Data';
            return;
        }
        
        // If both fail, shortcuts stays [] and UI fallback handles it
    }
    
    // STEP 1: TRY/CATCH + GUARD CLAUSES - Never let API failures crash app
    async tryProductionAPI() {
        try {
            const response = await fetch('https://barrycumbie.github.io/bearbot/assets/data/shortcut-data.json');
            
            if (!response.ok) return null;  // GUARD: Bad response = fail gracefully
            
            const data = await response.json();
            
            // GUARD: Validate data structure before using
            if (!data?.shortcuts?.length) return null;
            
            return data.shortcuts;
            
        } catch (error) {
            console.log('❌ API failed:', error.message);
            return null; // NEVER throw - return null instead
        }
    }
    
    // STEP 1: GUARD CLAUSES for backup data
    async tryBackupData() {
        try {
            const response = await fetch('./assets/data/shortcuts-backup.json');
            if (!response.ok) return null;  // GUARD
            
            const data = await response.json();
            if (!data?.shortcuts) return null;  // GUARD
            
            return data.shortcuts;
        } catch (error) {
            return null; // Fail gracefully
        }
    }
    
    render() {
        this.hideLoading();
        this.showDataInfo();
        this.showShortcuts();
    }
    
    // STEP 2: FALLBACK VALUES - Use ?? to provide safe defaults
    showDataInfo() {
        const dataInfo = document.getElementById('data-info');
        const recordCount = document.getElementById('record-count');
        const sourceType = document.getElementById('source-type');
        
        // GUARD: Exit if elements missing
        if (!dataInfo || !recordCount || !sourceType) return;
        
        dataInfo.style.display = 'block';
        
        // STEP 2: ?? operator provides safe fallback values
        recordCount.textContent = this.shortcuts?.length ?? 0;
        sourceType.textContent = this.dataSource ?? 'Unknown Source';
    }
    
    // 🎯 SHORTCUTS DISPLAY - Simple numbered list
    showShortcuts() {
        const container = document.getElementById('shortcuts-container');
        
        // GUARD: Check elements exist
        if (!container) {
            console.log('⚠️ Missing shortcuts container');
            return;
        }
        
        container.style.display = 'block';
        
        // GUARD: Handle empty data gracefully
        if (!this.shortcuts?.length) {
            container.innerHTML = '<p>No shortcuts available</p>';
            return;
        }
        
        // STEP 1 + 2: GUARD CLAUSES + FALLBACK VALUES in data processing
        const listItems = this.shortcuts.map(shortcut => {
            const name = shortcut.name ?? 'Unnamed Shortcut';  // STEP 2: Fallback
            
            // STEP 1: GUARD for different data structures
            let macKeys, pcKeys;
            if (shortcut.keystrokes) {
                // Production API format
                macKeys = shortcut.keystrokes.mac || 'N/A';
                pcKeys = shortcut.keystrokes.pc || 'N/A';
            } else {
                // Backup data format  
                macKeys = this.renderKeys(shortcut.mac);
                pcKeys = this.renderKeys(shortcut.pc);
            }
            
            const description = shortcut.description ? ` - ${shortcut.description}` : '';
            
            return `<li>
                <strong>${this.escapeHtml(name)}</strong> - 
                Mac: ${macKeys} | PC: ${pcKeys}${this.escapeHtml(description)}
            </li>`;
        }).join('');
        
        container.innerHTML = `<ul>${listItems}</ul>`;
    }
    
    // STEP 1: GUARD CLAUSES for key rendering
    renderKeys(keys) {
        if (!keys?.length) return 'N/A';  // GUARD + fallback
        return keys.map(key => `[${this.escapeHtml(key)}]`).join(' + ');
    }
    
    // STEP 1: GUARD against XSS attacks
    escapeHtml(text) {
        if (!text) return '';  // GUARD
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    // BASIC UTILITY FUNCTIONS
    retry() {
        this.init();
    }

    showLoading() {
        document.getElementById('loading').style.display = 'block';
        ['data-info', 'shortcuts-container', 'error'].forEach(id => {
            document.getElementById(id).style.display = 'none';
        });
    }
    
    hideLoading() {
        document.getElementById('loading').style.display = 'none';
    }
}

// STEP-BY-STEP INITIALIZATION
let app;

document.addEventListener('DOMContentLoaded', () => {
    console.log('🎯 Starting Defensive JavaScript Demo');
    console.log('STEP 1: Guard Clauses → STEP 2: Fallback Values → STEP 3: UI Fallback');
    
    app = new SimpleKeyboardApp();
    window.app = app;  // For debugging in console
    
    // Set up retry button
    document.getElementById('retry-button')?.addEventListener('click', () => app.retry());
});