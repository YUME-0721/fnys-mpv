// preload/plugins/titlebar.ts
import { ipcRenderer } from 'electron';
import { registerHook } from '../core/hooks';
import { HookType } from '../core/hooks';
import logger from '../core/logger';

function injectTitleBar(): void {
    logger.info('Injecting custom title bar...');
    if (document.getElementById('custom-titlebar')) return;

    const bar = document.createElement('div');
    bar.id = 'custom-titlebar';
    bar.style.cssText = `
        height:32px;
        width:100vw;
        background:rgba(255,255,255,0)!important;
        backdrop-filter: blur(12px)!important;
        -webkit-app-region:drag;
        position:fixed;
        top:0;
        left:0;
        z-index:99999;
        display:flex;
        justify-content:flex-end;
        align-items:center;
        transition: background 0.3s ease;
    `;

    bar.innerHTML = `
        <div id="titlebar-btns" style="-webkit-app-region:no-drag; display:flex; gap:2px; padding-right:4px;">
            <button id="min-btn" style="
                background:transparent; 
                border:none; 
                width:34px;
                height:32px;
                display:flex;
                align-items:center;
                justify-content:center;
                cursor:pointer;
                border-radius:4px;
                transition:all 0.2s ease;
            ">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                    <path d="M2 8H14" stroke="#888" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
            </button>
            <button id="max-btn" style="
                background:transparent; 
                border:none; 
                width:34px;
                height:32px;
                display:flex;
                align-items:center;
                justify-content:center;
                cursor:pointer;
                border-radius:4px;
                transition:all 0.2s ease;
            ">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                    <rect x="3" y="3" width="10" height="10" rx="1.5" stroke="#888" stroke-width="1.5"/>
                </svg>
            </button>
            <button id="close-btn" style="
                background:transparent; 
                border:none; 
                width:34px;
                height:32px;
                display:flex;
                align-items:center;
                justify-content:center;
                cursor:pointer;
                border-radius:4px;
                transition:all 0.2s ease;
            ">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                    <path d="M4 4L12 12M12 4L4 12" stroke="#888" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
            </button>
        </div>
    `;

    // 添加body顶部内边距
    document.body.style.paddingTop = '10px';
    // 防止出现双重滚动条
    document.documentElement.style.overflowY = 'hidden';
    document.body.appendChild(bar);

    // 按钮交互效果
    const buttonIds: string[] = ['min-btn', 'max-btn', 'close-btn'];
    buttonIds.forEach((id: string) => {
        const btn = document.getElementById(id) as HTMLButtonElement;
        if (!btn) return;

        // 平滑的悬停效果
        btn.addEventListener('mouseenter', () => {
            if (id === 'close-btn') {
                btn.style.background = 'rgba(232, 17, 35, 0.2)';
                const pathElement = btn.querySelector('path') as SVGPathElement;
                if (pathElement) pathElement.style.stroke = '#fff';
            } else {
                btn.style.background = 'rgba(0, 0, 0, 0.06)';
                const svgElement = btn.querySelector('path, rect') as SVGElement;
                if (svgElement) svgElement.style.stroke = '#fff';
            }
        });

        btn.addEventListener('mouseleave', () => {
            btn.style.background = 'transparent';
            const svgElement = btn.querySelector('path, rect') as SVGElement;
            if (svgElement) svgElement.style.stroke = '#888';
        });
    });

    // 窗口控制功能
    const minBtn = document.getElementById('min-btn');
    const maxBtn = document.getElementById('max-btn');
    const closeBtn = document.getElementById('close-btn');

    if (minBtn) {
        minBtn.addEventListener('click', () => {
            ipcRenderer.send('window-minimize');
        });
    }

    if (maxBtn) {
        maxBtn.addEventListener('click', () => {
            ipcRenderer.send('window-maximize');
        });
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            ipcRenderer.send('window-close');
        });
    }
}

/**
 * 在网页内容的搜索/用户区域旁边插入刷新按钮
 * 优先模式：注入到用户按钮旁边（主页/媒体库）
 * 降级模式：固定定位悬浮按钮（详情页等没有用户按钮的页面）
 */
function injectRefreshButton(): void {
    // NOTE: 详情页通过 SPA 导航时，搜索/用户按钮的 DOM 结构完全不同
    // 它们不是 <button> 元素，也没有 rounded-full 类名
    // 因此需要降级为固定定位悬浮按钮

    const REFRESH_BTN_ID = 'custom-refresh-btn';
    const FALLBACK_BTN_ID = 'custom-refresh-btn-fallback';

    /**
     * 查找用户按钮（头部区域中最右边的圆形按钮）
     */
    const findUserButton = (): HTMLElement | null => {
        const btns = Array.from(document.querySelectorAll('button'));
        const filtered = btns.filter(btn => {
            if (btn.closest('#custom-titlebar')) return false;
            if (btn.id === REFRESH_BTN_ID || btn.id === FALLBACK_BTN_ID) return false;
            if (!btn.className || !btn.className.includes('rounded-full')) return false;
            const r = btn.getBoundingClientRect();
            return r.width > 0 && r.top >= 0 && r.top < 80;
        });
        if (filtered.length === 0) return null;

        // 选最右边的（用户按钮在搜索按钮右边）
        let best: HTMLElement | null = null;
        let bestLeft = -Infinity;
        for (const btn of filtered) {
            const r = btn.getBoundingClientRect();
            if (r.left > bestLeft) {
                bestLeft = r.left;
                best = btn as HTMLElement;
            }
        }
        return best;
    };

    /**
     * 创建刷新按钮的通用 SVG 内容和事件绑定
     */
    const setupRefreshButton = (btn: HTMLElement): void => {
        btn.title = '刷新页面';
        btn.innerHTML = `
            <svg viewBox="0 -960 960 960">
                <path d="M480-160q-134 0-227-93t-93-227q0-134 93-227t227-93q69 0 132 28.5T720-690v-110h80v280H520v-80h168q-32-56-87.5-88T480-720q-100 0-170 70t-70 170q0 100 70 170t170 70q77 0 139-44t87-116h84q-28 106-114 173t-196 67Z" fill="rgba(255,255,255,0.7)"/>
            </svg>
        `;

        // 通过 JS 强制设置 SVG 尺寸，防止继承的 CSS 类覆盖
        const svgEl = btn.querySelector('svg') as SVGElement;
        if (svgEl) {
            svgEl.setAttribute('width', '24');
            svgEl.setAttribute('height', '24');
            svgEl.style.setProperty('width', '24px', 'important');
            svgEl.style.setProperty('height', '24px', 'important');
            svgEl.style.setProperty('min-width', '24px', 'important');
            svgEl.style.setProperty('min-height', '24px', 'important');

        }

        // 阻止事件冒泡（防止触发父元素的点击事件）
        btn.addEventListener('mousedown', (e) => e.stopPropagation());
        btn.addEventListener('mouseup', (e) => e.stopPropagation());

        btn.addEventListener('mouseenter', (e) => e.stopPropagation());
        btn.addEventListener('mouseleave', (e) => e.stopPropagation());

        // 点击刷新
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            e.preventDefault();
            location.reload();
        });
    };

    /**
     * 尝试注入到用户按钮旁边（优先模式）
     */
    const tryInjectSibling = (): boolean => {
        if (document.getElementById(REFRESH_BTN_ID)) return true;

        const userBtn = findUserButton();
        if (!userBtn) return false;

        const container = userBtn.parentElement;
        if (!container) return false;
        if (userBtn.getBoundingClientRect().width === 0) return false;

        // 计算兄弟按钮间距
        const siblings = Array.from(container.children).filter(
            c => c.id !== REFRESH_BTN_ID && c.id !== FALLBACK_BTN_ID
        ) as HTMLElement[];
        let gap = 8;
        if (siblings.length >= 2) {
            const prev = siblings[siblings.length - 2].getBoundingClientRect();
            const last = siblings[siblings.length - 1].getBoundingClientRect();
            gap = last.left - prev.right;
            if (gap <= 0) gap = 8;
        }

        // 创建刷新按钮，复制用户按钮类名
        const refreshBtn = document.createElement('button');
        refreshBtn.id = REFRESH_BTN_ID;
        refreshBtn.className = userBtn.className;
        refreshBtn.style.marginLeft = `${gap}px`;
        setupRefreshButton(refreshBtn);

        // 插入到用户按钮后面
        userBtn.insertAdjacentElement('afterend', refreshBtn);
        container.style.overflow = 'visible';
        container.style.flexShrink = '0';

        // 移除降级按钮（如果存在）
        const fallback = document.getElementById(FALLBACK_BTN_ID);
        if (fallback) fallback.remove();

        logger.info('Refresh button injected as sibling of user button');
        return true;
    };

    /**
     * 创建固定定位的悬浮刷新按钮（降级模式）
     * NOTE: 样式模仿原生圆形按钮，位置在标题栏按钮左边
     */
    const showFallbackButton = (): void => {
        // 优先模式的按钮存在时不显示降级按钮
        if (document.getElementById(REFRESH_BTN_ID)) return;
        if (document.getElementById(FALLBACK_BTN_ID)) return;

        const btn = document.createElement('button');
        btn.id = FALLBACK_BTN_ID;
        btn.style.cssText = `
            position: fixed;
            top: 4px;
            right: 115px;
            z-index: 99998;
            width: 36px;
            height: 36px;
            border-radius: 50%;
            border: none;
            background: rgba(255, 255, 255, 0.08);
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.2s ease;
            -webkit-app-region: no-drag;
        `;
        setupRefreshButton(btn);

        // 额外悬停效果（增强背景）
        btn.addEventListener('mouseenter', () => {
            btn.style.background = 'rgba(255, 255, 255, 0.15)';
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.background = 'rgba(255, 255, 255, 0.08)';
        });

        document.body.appendChild(btn);
        logger.info('Refresh fallback button shown (fixed position)');
    };

    /**
     * 主注入逻辑：优先注入到用户按钮旁边，失败则显示降级按钮
     */
    const inject = (): void => {
        if (document.getElementById(REFRESH_BTN_ID)) return;
        if (!tryInjectSibling()) {
            showFallbackButton();
        }
    };

    // 立即尝试注入
    inject();

    // DOM 未就绪时等待变化后重试
    if (!document.getElementById(REFRESH_BTN_ID) && !document.getElementById(FALLBACK_BTN_ID)) {
        const initObserver = new MutationObserver(() => {
            inject();
            if (document.getElementById(REFRESH_BTN_ID) || document.getElementById(FALLBACK_BTN_ID)) {
                initObserver.disconnect();
            }
        });
        initObserver.observe(document.body, { childList: true, subtree: true });
        setTimeout(() => initObserver.disconnect(), 10000);
    }

    // 持续监听：React 重渲染可能移除按钮，需要自动重新注入
    const reInjectObserver = new MutationObserver(() => {
        const hasMain = !!document.getElementById(REFRESH_BTN_ID);
        const hasFallback = !!document.getElementById(FALLBACK_BTN_ID);

        if (!hasMain && !hasFallback) {
            inject();
        }

        // 当用户按钮出现时，尝试从降级切换到优先模式
        if (hasFallback && !hasMain) {
            if (tryInjectSibling()) {
                const fallback = document.getElementById(FALLBACK_BTN_ID);
                if (fallback) fallback.remove();
            }
        }
    });
    reInjectObserver.observe(document.body, { childList: true, subtree: true });

    // 兜底定时检查：确保 SPA 导航后按钮始终存在
    setInterval(() => {
        const hasMain = !!document.getElementById(REFRESH_BTN_ID);
        const hasFallback = !!document.getElementById(FALLBACK_BTN_ID);

        if (!hasMain && !hasFallback) {
            inject();
        }

        // 定时尝试从降级升级到优先模式
        if (hasFallback && !hasMain) {
            if (tryInjectSibling()) {
                const fallback = document.getElementById(FALLBACK_BTN_ID);
                if (fallback) fallback.remove();
            }
        }
    }, 2000);
}

// 注册到 hook
registerHook(HookType.OnReady, injectTitleBar);
registerHook(HookType.OnReady, injectRefreshButton);

export { };
