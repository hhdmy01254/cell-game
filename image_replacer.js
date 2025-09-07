// 高级图片替换工具 - 彻底解决picsum.photos图片无法加载的问题

// 立即执行，不等待页面加载完成
(function() {
    // 彩色占位符生成器
    function generatePlaceholder(width, height, text = '') {
        // 生成随机颜色，但保持一致性（基于尺寸和文本生成固定颜色）
        const colors = [
            '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
            '#F7DC6F', '#BB8FCE', '#85C1E9', '#F8C471', '#82E0AA',
            '#D7BDE2', '#AED6F1', '#FAD7A0', '#A3E4D7', '#E8DAEF'
        ];
        // 基于尺寸和文本生成一个固定的索引，确保相同类型的图片使用相同的颜色
        const hash = (width + height + text).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const colorIndex = hash % colors.length;
        const color = colors[colorIndex];
        
        // 创建一个SVG数据URL作为占位符
        const fontSize = Math.min(width, height) / 10;
        const svg = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}'%3E%3Crect width='100%25' height='100%25' fill='${color.replace('#', '%23')}'/%3E%3Ctext x='50%25' y='50%25' font-family='Arial' font-size='${fontSize}' text-anchor='middle' fill='white' dominant-baseline='middle'%3E${text || '图片' + width + 'x' + height}%3C/text%3E%3C/svg%3E`;
        return svg;
    }
    
    // 图片加载错误处理函数
    function handleImageError(event) {
        const img = event.target;
        // 获取图片尺寸
        const width = img.width || img.naturalWidth || 200;
        const height = img.height || img.naturalHeight || 200;
        
        // 生成占位符文本
        let placeholderText = '';
        if (img.alt && img.alt.includes('用户')) {
            placeholderText = '用户';
        } else if (img.alt && img.alt.includes('游戏')) {
            placeholderText = '游戏';
        } else if (img.alt) {
            // 使用alt文本的前两个字
            placeholderText = img.alt.substring(0, 2);
        }
        
        // 替换图片源为占位符
        img.src = generatePlaceholder(width, height, placeholderText);
        img.onerror = null; // 防止无限循环
    }
    
    // 直接替换所有picsum.photos图片源
    function replacePicsumImages() {
        const images = document.querySelectorAll('img[src*="picsum.photos"]');
        images.forEach(img => {
            // 获取尺寸信息
            let width = 200;
            let height = 200;
            
            // 从URL中提取尺寸
            const sizeMatch = img.src.match(/picsum\.photos\/(\d+)\/(\d+)/);
            if (sizeMatch) {
                width = parseInt(sizeMatch[1], 10);
                height = parseInt(sizeMatch[2], 10);
            }
            
            // 生成占位符文本
            let placeholderText = '';
            if (img.alt && img.alt.includes('用户')) {
                placeholderText = '用户';
            } else if (img.alt && img.alt.includes('游戏')) {
                placeholderText = '游戏';
            }
            
            // 直接替换图片源，不等待错误发生
            img.src = generatePlaceholder(width, height, placeholderText);
        });
    }
    
    // MutationObserver监听新添加的图片
    function setupMutationObserver() {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'childList') {
                    mutation.addedNodes.forEach((node) => {
                        if (node.nodeType === 1) { // Element node
                            // 检查新添加的节点是否是图片
                            if (node.tagName === 'IMG' && node.src.includes('picsum.photos')) {
                                handleImageError({ target: node });
                            }
                            // 检查新添加的节点是否包含图片
                            const newImages = node.querySelectorAll('img[src*="picsum.photos"]');
                            newImages.forEach(img => handleImageError({ target: img }));
                        }
                    });
                }
            });
        });
        
        // 开始观察文档变化
        observer.observe(document, {
            childList: true,
            subtree: true
        });
    }
    
    // 立即替换当前已有的图片
    replacePicsumImages();
    
    // 设置错误处理器
    const images = document.querySelectorAll('img');
    images.forEach(img => {
        img.addEventListener('error', handleImageError);
    });
    
    // 设置MutationObserver监听动态添加的图片
    setupMutationObserver();
    
    // 页面加载完成后再检查一次
    window.addEventListener('load', replacePicsumImages);
})();