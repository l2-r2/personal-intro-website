/**
 * main.js —— 个人简介页面交互逻辑
 * 功能：
 *   - 导航栏滚动阴影
 *   - 回到顶部按钮显隐
 *   - 导航链接根据滚动位置高亮
 *   - 锚点平滑滚动（处理导航栏偏移）
 *   - 卡片滚动入场动画（Intersection Observer）
 *   - 首屏可见元素立即显示
 */

(function () {
    'use strict';

    // ==================== DOM 元素引用 ====================
    const navbar = document.getElementById('navbar');
    const backToTopBtn = document.getElementById('backToTop');
    const navLinks = document.querySelectorAll('.navbar__links a');
    // 获取所有需要滚动reveal动画的元素（带有 data-reveal 属性）
    const revealElements = document.querySelectorAll('[data-reveal]');

    // ==================== 导航栏滚动阴影 ====================
    function updateNavbarShadow() {
        if (window.scrollY > 10) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }

    // ==================== 回到顶部按钮显隐 ====================
    function updateBackToTop() {
        if (window.scrollY > 500) {
            backToTopBtn.classList.add('visible');
        } else {
            backToTopBtn.classList.remove('visible');
        }
    }

    // ==================== 导航链接高亮 ====================
    function updateActiveNavLink() {
        // 收集所有目标区域的位置信息
        const sections = [];
        navLinks.forEach(function (link) {
            const sectionId = link.getAttribute('data-section');
            const section = document.getElementById(sectionId);
            if (section) {
                const rect = section.getBoundingClientRect();
                sections.push({
                    id: sectionId,
                    // 计算区域在文档中的绝对位置（减去100px偏移量，让切换更自然）
                    top: rect.top + window.scrollY - 100,
                    bottom: rect.bottom + window.scrollY - 100,
                    link: link
                });
            }
        });

        const scrollPos = window.scrollY;
        let activeId = null;

        // 判断当前滚动位置属于哪个区域
        sections.forEach(function (s) {
            if (scrollPos >= s.top && scrollPos < s.bottom) {
                activeId = s.id;
            }
        });

        // 如果滚动到页面底部附近，高亮最后一个（联系）区域
        if (!activeId && scrollPos + window.innerHeight >= document.body.scrollHeight - 100) {
            activeId = 'contact';
        }

        // 更新所有导航链接的 active 状态
        navLinks.forEach(function (link) {
            link.classList.remove('active');
            if (link.getAttribute('data-section') === activeId) {
                link.classList.add('active');
            }
        });
    }

    // ==================== 滚动事件监听（使用 requestAnimationFrame 优化性能） ====================
    let ticking = false;
    function onScroll() {
        if (!ticking) {
            requestAnimationFrame(function () {
                updateNavbarShadow();
                updateBackToTop();
                updateActiveNavLink();
                ticking = false;
            });
            ticking = true;
        }
    }
    window.addEventListener('scroll', onScroll, { passive: true });

    // ==================== 回到顶部按钮点击 ====================
    backToTopBtn.addEventListener('click', function () {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // ==================== 导航链接点击 —— 平滑滚动到对应区域 ====================
    navLinks.forEach(function (link) {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            const sectionId = this.getAttribute('data-section');
            const target = document.getElementById(sectionId);
            if (!target) return;

            // 计算偏移量：导航栏高度 + 额外8px间距
            const navHeight = navbar.getBoundingClientRect().height;
            const targetPosition = target.getBoundingClientRect().top + window.scrollY - navHeight - 8;

            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        });
    });

    // ==================== 滚动入场动画 —— Intersection Observer ====================
    const observerOptions = {
        root: null,              // 使用视口作为观察根
        rootMargin: '0px 0px -40px 0px', // 底部留40px余量，元素在即将进入时提前触发
        threshold: 0.15         // 元素15%可见时触发
    };

    const revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                // 添加 revealed 类触发CSS过渡动画
                entry.target.classList.add('revealed');
                // 显示后停止观察该元素，避免重复触发
                revealObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // 观察所有需要入场动画的元素
    revealElements.forEach(function (el) {
        revealObserver.observe(el);
    });

    // ==================== 首屏可见元素立即显示 ====================
    function checkInitialVisibility() {
        revealElements.forEach(function (el) {
            const rect = el.getBoundingClientRect();
            // 如果元素已在视口内（即使是部分可见）
            if (rect.top < window.innerHeight && rect.bottom > 0) {
                el.classList.add('revealed');
                revealObserver.unobserve(el);
            }
        });
    }

    // ==================== 初始化 ====================
    function init() {
        updateNavbarShadow();
        updateBackToTop();
        updateActiveNavLink();
        checkInitialVisibility();
    }

    // DOM 加载完成后初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();