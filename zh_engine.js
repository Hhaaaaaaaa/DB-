// 1. 样式与 UI (Apple 极简风格)
const style = document.createElement('style');
style.innerHTML = `
    #zh-status-bar { position:fixed; bottom:30px; left:30px; background: rgba(255,255,255,0.7); backdrop-filter: blur(15px); border-radius: 20px; padding:12px 20px; z-index:100001; box-shadow: 0 8px 32px rgba(0,0,0,0.1); border: 1px solid rgba(255,255,255,0.4); display:flex; align-items:center; gap:15px; }
    .status-count { font-size:18px; font-weight:700; color:#007AFF; }
    .apple-btn { background: #007AFF; color: white; border: none; border-radius: 12px; padding: 8px 18px; font-size: 13px; font-weight: 600; cursor: pointer; }
`;
document.head.appendChild(style);

// 2. 知乎数据抓取核心
let zhReviews = JSON.parse(localStorage.getItem('zh_temp_answers') || '[]');

function collectZhihu() {
    const items = document.querySelectorAll('.AnswerItem');
    let newCount = 0;
    items.forEach(el => {
        // 知乎的标题通常在 ContentItem-title 或者父级问题中
        const a = el.querySelector('.ContentItem-title a') || document.querySelector('.QuestionHeader-title');
        const meta = el.querySelector('meta[itemprop="url"]');
        if (a && meta) {
            const url = meta.content;
            const title = a.innerText.trim();
            if (!zhReviews.find(r => r.url === url)) {
                zhReviews.push({ title, url });
                newCount++;
            }
        }
    });
    if (newCount > 0) {
        localStorage.setItem('zh_temp_answers', JSON.stringify(zhReviews));
        updateBar();
    }
}

// 自动执行并监听滚动
window.addEventListener('scroll', collectZhihu);
collectZhihu();

// 3. 状态条更新
function updateBar() {
    let bar = document.getElementById('zh-status-bar');
    if (!bar) {
        bar = document.createElement('div');
        bar.id = 'zh-status-bar';
        document.body.appendChild(bar);
    }
    bar.innerHTML = `
        <div style="display:flex; flex-direction:column;">
            <span class="status-count">${zhReviews.length}</span>
            <span style="font-size:10px; color:#888;">已捕获回答</span>
        </div>
        <button id="btn-zh-show" class="apple-btn">导出回答</button>
    `;
    document.getElementById('btn-zh-show').onclick = () => alert("知乎引擎已就绪，正在准备排版窗口...");
}
updateBar();