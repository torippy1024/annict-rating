import { StrictMode } from 'react';
import { createRoot, Root } from 'react-dom/client';
import WorkRatingComponent from './../components/WorkRatingComponent';
import { getStoredRatings, WorkData } from './../utils/storage';
import './main.css'; // Tailwind CSSのインポート（別途設定が必要）

// ===============================================
// 1. ポーリング設定と変数
// ===============================================

const RATING_CONTAINER_CLASS = 'annict-rating-mount-point';
const POLLING_INTERVAL = 500; // 500ミリ秒ごと
let lastUrl = window.location.href;
let intervalId: number | null = null;

// 作品IDとDOM要素、React Rootを管理するマップ
const mountedRoots = new Map<string, { container: HTMLElement, root: Root }>();

// ===============================================
// 2. UIマウント/アンマウント/再マウントロジック
// ===============================================

async function injectRatingUI() {
    // 1. URLチェック: 対象外ページなら処理をスキップ
    if (!window.location.href.includes('annict.com')){
        return; 
    }

    const allRatings = await getStoredRatings();
    const workCardSelector = '.c-work-grid__col .c-work-card'; 
    const titleContainerSelector = '.mt-2.w-100'; 
    
    // 2. 新しいカードをスキャンしてReactをマウント
    document.querySelectorAll(workCardSelector).forEach((workCard) => {
        const existingMountPoint = workCard.querySelector(`.${RATING_CONTAINER_CLASS}`);
        if (existingMountPoint) {
            return; // 既にマウント済みならスキップ
        }

        const dropdownElement = workCard.querySelector('[data-status-select-dropdown-work-id-value]');
        const workId = dropdownElement?.getAttribute('data-status-select-dropdown-work-id-value');
        const titleContainer = workCard.querySelector(titleContainerSelector);

        if (workId && titleContainer) {
            const initialData: WorkData = allRatings[workId] || { score: null, text: '' };
            
            // マウント用コンテナを作成し、挿入
            const container = document.createElement('div');
            container.className = RATING_CONTAINER_CLASS;
            titleContainer.insertAdjacentElement('afterend', container);

            // React Rootを作成
            const root = createRoot(container);
            root.render(
                <StrictMode>
                    <WorkRatingComponent workId={workId} initialData={initialData} />
                </StrictMode>
            );

            // 管理マップに追加
            mountedRoots.set(workId, { container, root });
        }
    });
}

/**
 * URL変更検知ロジック
 */
function checkUrlChange() {
    const currentUrl = window.location.href;
    
    if (currentUrl !== lastUrl) {
        // 1. 古いReactコンポーネントを全てアンマウントし、DOMを削除
        mountedRoots.forEach(({ root, container }) => {
            root.unmount();
            container.remove();
        });
        mountedRoots.clear();

        lastUrl = currentUrl;
        
        // 2. 新しいDOMが描画されるのを待って再注入
        setTimeout(injectRatingUI, 50); 
    }
    
    // URLが変わっていなくても、スクロールやDOM変更で新しいカードが追加された可能性をチェック
    // ポーリングごとに実行することで、DOM監視の代わりとする
    injectRatingUI();
}

// ===============================================
// 3. 初期化処理
// ===============================================

function initialize() {
    // 既存のsetIntervalがあればクリア
    if (intervalId !== null) {
        clearInterval(intervalId);
    }
    
    // 初期注入
    injectRatingUI(); 

    // ポーリングを開始
    intervalId = window.setInterval(checkUrlChange, POLLING_INTERVAL); 
}

// 拡張機能のContent Scriptとしてロードされたら開始
initialize();