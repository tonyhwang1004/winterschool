// 리뉴얼: 스크롤하면 제목·카드가 부드럽게 나타남. 신청 기능과 무관, 이 파일이 없어도 화면은 그대로 보임.
(function () {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var sel = '.section-header,.brand-feature-item,.feature-card,.management-card,.review-card,.penalty-level,.rules-card,.gallery-item-large,.application-form-container,.pricing-info,.location-item';
    var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
            if (!e.isIntersecting) return;
            e.target.classList.add('r-on');
            io.unobserve(e.target);
        });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll(sel).forEach(function (el) {
        // 이미 화면에 보이는 것은 숨기지 않음(깜빡임 방지)
        if (el.getBoundingClientRect().top < innerHeight) return;
        // 같은 줄의 카드는 차례로
        var i = Array.prototype.indexOf.call(el.parentNode.children, el) % 3;
        el.style.setProperty('--r-d', (i * 0.08) + 's');
        el.classList.add('r-in');
        io.observe(el);
    });
    // 안전장치: 탭을 바꿔 새로 나타난 구역이 숨은 채 남지 않게
    document.addEventListener('click', function (e) {
        if (!e.target.closest('.biz-tab,.apply-type-btn,[data-biz]')) return;
        setTimeout(function () {
            document.querySelectorAll('.r-in:not(.r-on)').forEach(function (el) {
                if (el.getBoundingClientRect().top < innerHeight) el.classList.add('r-on');
            });
        }, 60);
    });
})();
