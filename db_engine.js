// 1. 注入样式 (新增全选/反选及图标样式)
const style = document.createElement('style');
style.innerHTML = `
    #db-selector-mask { position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(255,255,255,0.4); backdrop-filter: saturate(180%) blur(20px); z-index:100000; display:flex; justify-content:center; align-items:center; font-family: -apple-system, BlinkMacSystemFont, "SF Pro SC", "PingFang SC", sans-serif; }
    #db-selector-win { width:520px; max-height:75%; background:rgba(255,255,255,0.85); border-radius:24px; padding:32px; display:flex; flex-direction:column; box-shadow: 0 30px 60px rgba(0,0,0,0.12); border: 1px solid rgba(255,255,255,0.3); }
    
    /* 顶部标题与控制区 */
    .db-win-header { display:flex; justify-content:space-between; align-items:center; }
    .db-win-header h3 { margin:0; color:#000; font-size:22px; font-weight:600; }
    .db-select-controls { display:flex; gap:8px; }
    .control-icon-btn { background:rgba(0,0,0,0.05); border:none; border-radius:8px; padding:6px 10px; font-size:12px; font-weight:500; color:#555; cursor:pointer; transition:0.2s; }
    .control-icon-btn:hover { background:rgba(0,0,0,0.1); color:#000; }

    /* 分段选择器 */
    .db-format-selector { display:flex; background:rgba(0,0,0,0.05); padding:2px; border-radius:10px; margin-top:15px; }
    .format-option { flex:1; text-align:center; padding:8px 0; font-size:13px; font-weight:500; cursor:pointer; border-radius:8px; transition:0.2s; color:#666; }
    .format-option.active { background:#fff; color:#000; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }

    #db-list-container { overflow-y:auto; margin:15px 0; flex-grow: 1; }
    #db-list-container::-webkit-scrollbar { width: 4px; }
    #db-list-container::-webkit-scrollbar-thumb { background: #ddd; border-radius: 10px; }
    .db-item { display:flex; align-items:center; padding:12px 10px; border-radius: 12px; margin-bottom:4px; transition:0.2s; cursor: pointer; }
    .db-item:hover { background: rgba(0,0,0,0.03); }
    .db-item input[type="checkbox"] { width:18px; height:18px; margin-right:12px; accent-color: #000; flex-shrink: 0; }
    .db-index-badge { font-size:11px; font-weight:700; color:#888; background:rgba(0,0,0,0.05); border-radius:8px; width:24px; height:24px; display:flex; align-items:center; justify-content:center; margin-right:12px; flex-shrink: 0; }
    .db-item span { font-size:14px; color:#333; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

    .db-win-btns { display:flex; gap:12px; padding-top:20px; }
    .db-btn { padding:14px 24px; border:none; border-radius:14px; cursor:pointer; font-weight:600; font-size:16px; transition:0.2s; }
    .db-btn-main { background:#000; color:#fff; flex:2; }
    .db-btn-main:hover { opacity:0.8; }
    .db-btn-main:disabled { background:#ccc; }
    .db-btn-cancel { background:rgba(0,0,0,0.05); color:#000; flex:1; }

    #db-status-bar { position:fixed; bottom:30px; left:30px; background: rgba(255,255,255,0.7); backdrop-filter: blur(15px); border-radius: 20px; padding:12px 20px; z-index:100001; box-shadow: 0 8px 32px rgba(0,0,0,0.08); border: 1px solid rgba(255,255,255,0.4); display:flex; align-items:center; gap:15px; }
    .status-count { font-size:18px; font-weight:700; color:#000; }
    .status-label { font-size:11px; color:#888; margin-top:2px; }
    .apple-btn { background: #007AFF; color: white; border: none; border-radius: 12px; padding: 8px 18px; font-size: 13px; font-weight: 600; cursor: pointer; }
    #db-progress-container { width:100%; height:4px; background:rgba(0,0,0,0.05); border-radius:2px; margin:15px 0; display:none; overflow:hidden; }
    #db-progress-fill { width:0%; height:100%; background:#007AFF; transition: width 0.3s; }
`;
document.head.appendChild(style);

// 2. 数据采集逻辑
let storedReviews = JSON.parse(localStorage.getItem('douban_temp_reviews') || '[]');
function autoCollect() {
    const items = document.querySelectorAll('.review-item');
    let newFound = false;
    items.forEach(el => {
        const a = el.querySelector('h2 a, .title a, .main-bd h2 a');
        if (a && a.href.includes('/review/')) {
            const url = a.href, title = a.innerText.trim();
            if (!storedReviews.find(r => r.url === url)) { storedReviews.push({ title, url }); newFound = true; }
        }
    });
    if (newFound) localStorage.setItem('douban_temp_reviews', JSON.stringify(storedReviews));
}
autoCollect();

// 3. 悬浮状态栏
if (!document.getElementById('db-status-bar')) {
    const bar = document.createElement('div');
    bar.id = 'db-status-bar';
    document.body.appendChild(bar);
    const updateBar = () => {
        bar.innerHTML = `<div style="display:flex; flex-direction:column; min-width:60px;"><span class="status-count">${storedReviews.length}</span><span class="status-label">已捕获</span></div><button id="btn-show-win" class="apple-btn">导出</button><div id="btn-clear-data" style="padding:5px; cursor:pointer; opacity:0.3;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg></div>`;
        document.getElementById('btn-clear-data').onclick = () => { if(confirm("确定清空捕获记录吗？")) { localStorage.removeItem('douban_temp_reviews'); location.reload(); } };
        document.getElementById('btn-show-win').onclick = () => showSelectorWindow(storedReviews);
    };
    updateBar();
}

// 4. 下载窗口 - 新增全选/反选逻辑
function showSelectorWindow(items) {
    if(document.getElementById('db-selector-mask')) return;
    const mask = document.createElement('div');
    mask.id = 'db-selector-mask';
    let currentMode = 'zip'; 
    
    let listHtml = items.map((item, i) => `
        <label class="db-item">
            <input type="checkbox" class="db-check" data-url="${item.url}" data-title="${item.title}" checked>
            <div class="db-index-badge">${i+1}</div>
            <span>${item.title}</span>
        </label>`).join('');
        
    mask.innerHTML = `
        <div id="db-selector-win">
            <div class="db-win-header">
                <h3>书评库</h3>
                <div class="db-select-controls">
                    <button class="control-icon-btn" id="btn-select-all">全选</button>
                    <button class="control-icon-btn" id="btn-select-none">反选</button>
                </div>
            </div>
            <div class="db-format-selector">
                <div class="format-option active" data-mode="zip">打包为 ZIP</div>
                <div class="format-option" data-mode="direct">保存为独立文件</div>
            </div>
            <div id="db-list-container">${listHtml}</div>
            <div id="db-progress-container"><div id="db-progress-fill"></div></div>
            <div id="db-progress-text" style="text-align:center; color:#888; font-size:12px; margin-bottom:10px; display:none;"></div>
            <div class="db-win-btns">
                <button class="db-btn db-btn-cancel" id="btn-close-win">取消</button>
                <button class="db-btn db-btn-main" id="btn-start-download">下载 ZIP 压缩包</button>
            </div>
        </div>
    `;
    document.body.appendChild(mask);

    // 全选/反选逻辑修复
    document.getElementById('btn-select-all').onclick = () => {
        mask.querySelectorAll('.db-check').forEach(cb => cb.checked = true);
    };
    document.getElementById('btn-select-none').onclick = () => {
        mask.querySelectorAll('.db-check').forEach(cb => cb.checked = !cb.checked);
    };

    const options = mask.querySelectorAll('.format-option');
    const mainBtn = document.getElementById('btn-start-download');
    options.forEach(opt => {
        opt.onclick = () => {
            options.forEach(o => o.classList.remove('active'));
            opt.classList.add('active');
            currentMode = opt.getAttribute('data-mode');
            mainBtn.innerText = currentMode === 'zip' ? "下载 ZIP 压缩包" : "逐个下载";
        };
    });

    document.getElementById('btn-close-win').onclick = () => mask.remove();
    document.getElementById('btn-start-download').onclick = async () => {
        const selected = Array.from(document.querySelectorAll('.db-check:checked'));
        if (selected.length === 0) return alert("请勾选！");
        if (currentMode === 'direct' && selected.length > 10 && !confirm(`即将下载 ${selected.length} 个文件，是否继续？`)) return;
        
        const progFill = document.getElementById('db-progress-fill'), progText = document.getElementById('db-progress-text');
        document.getElementById('db-progress-container').style.display = "block"; progText.style.display = "block";
        mainBtn.disabled = true;

        const zip = new JSZip();

        for (let i = 0; i < selected.length; i++) {
            const url = selected[i].getAttribute('data-url'), title = selected[i].getAttribute('data-title');
            progFill.style.width = ((i + 1) / selected.length) * 100 + "%";
            progText.innerText = `抓取中: ${i + 1} / ${selected.length}`;

            try {
                await new Promise(r => setTimeout(r, 1100));
                const resp = await chrome.runtime.sendMessage({ action: "fetchUrl", url: url });
                const doc = new DOMParser().parseFromString(resp.data, 'text/html');
                const content = doc.querySelector('.review-content')?.innerHTML || "内容获取失败";
                
                const fileContent = `
                    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
                    <head><meta charset='utf-8'><style>body{font-family:SimSun,serif;padding:40px;}h1{text-align:center;}img{max-width:100%;}</style></head>
                    <body><h1>${title}</h1><p style='color:#666;text-align:center;'>原文: ${url}</p><hr>${content}</body></html>`;
                
                const blob = new Blob([fileContent], { type: 'application/msword' });
                const fileName = `${i+1}_${title.replace(/[\/\\:\*\?"<>\|]/g, "_")}.doc`;

                if (currentMode === 'zip') {
                    zip.file(fileName, blob);
                } else {
                    saveFile(blob, fileName);
                }
            } catch (e) { console.error(e); }
        }

        if (currentMode === 'zip') {
            const zipBlob = await zip.generateAsync({ type: "blob" });
            saveFile(zipBlob, `豆瓣书评备份_${new Date().getTime()}.zip`);
        }
        mask.remove();
    };
}

function saveFile(blob, name) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
}