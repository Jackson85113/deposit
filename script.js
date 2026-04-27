class DepositManager {
    constructor() {
        this.deposits = JSON.parse(localStorage.getItem('deposits')) || [];
        this.currentDate = new Date(); // 현재 달력에 표시할 날짜 기준
        
        this.initElements();
        this.addEventListeners();
        this.render();
    }

    initElements() {
        // Form elements
        this.form = document.getElementById('deposit-form');
        this.bankInput = document.getElementById('bank');
        this.amountInput = document.getElementById('amount');
        this.joinDateInput = document.getElementById('join-date');
        this.maturityDateInput = document.getElementById('maturity-date');
        
        // Calendar elements
        this.calendarMonthYear = document.getElementById('calendar-month-year');
        this.calendarDays = document.getElementById('calendar-days');
        this.prevMonthBtn = document.getElementById('prev-month');
        this.nextMonthBtn = document.getElementById('next-month');
        
        // List elements
        this.depositList = document.getElementById('deposit-list');
        this.totalAmountEl = document.getElementById('total-amount');
        this.thisMonthCountEl = document.getElementById('this-month-count');
        
        // Modal elements
        this.modal = document.getElementById('modal');
        this.closeModalBtn = document.getElementById('close-modal');
        this.modalDateTitle = document.getElementById('modal-date-title');
        this.modalDepositList = document.getElementById('modal-deposit-list');

        // 금액 입력 시 자동 콤마 처리
        this.amountInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/[^\d]/g, '');
            if (value) {
                e.target.value = parseInt(value, 10).toLocaleString('ko-KR');
            }
        });
    }

    addEventListeners() {
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addDeposit();
        });

        this.prevMonthBtn.addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() - 1);
            this.renderCalendar();
        });

        this.nextMonthBtn.addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() + 1);
            this.renderCalendar();
        });

        this.closeModalBtn.addEventListener('click', () => {
            this.modal.classList.add('hidden');
        });

        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.modal.classList.add('hidden');
            }
        });
    }

    addDeposit() {
        const bank = this.bankInput.value.trim();
        const amount = parseInt(this.amountInput.value.replace(/,/g, ''), 10);
        const joinDate = this.joinDateInput.value;
        const maturityDate = this.maturityDateInput.value;

        if (!bank || isNaN(amount) || !joinDate || !maturityDate) {
            alert('모든 항목을 올바르게 입력해주세요.');
            return;
        }

        const newDeposit = {
            id: Date.now().toString(),
            bank,
            amount,
            joinDate,
            maturityDate
        };

        this.deposits.push(newDeposit);
        this.saveDeposits();
        this.form.reset();
        
        // 새 예금이 추가된 달로 이동 (선택적 기능)
        // this.currentDate = new Date(maturityDate);
        
        this.render();
    }

    deleteDeposit(id) {
        if(confirm('정말로 이 예금 기록을 삭제하시겠습니까?')) {
            this.deposits = this.deposits.filter(d => d.id !== id);
            this.saveDeposits();
            this.render();
        }
    }

    saveDeposits() {
        // 만기일 순으로 정렬
        this.deposits.sort((a, b) => new Date(a.maturityDate) - new Date(b.maturityDate));
        localStorage.setItem('deposits', JSON.stringify(this.deposits));
    }

    formatCurrency(amount) {
        return amount.toLocaleString('ko-KR') + '원';
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;
    }

    render() {
        this.renderCalendar();
        this.renderList();
        this.updateSummary();
    }

    updateSummary() {
        const total = this.deposits.reduce((sum, d) => sum + d.amount, 0);
        this.totalAmountEl.textContent = this.formatCurrency(total);

        const currentMonth = this.currentDate.getMonth();
        const currentYear = this.currentDate.getFullYear();
        
        const thisMonthCount = this.deposits.filter(d => {
            const mDate = new Date(d.maturityDate);
            return mDate.getMonth() === currentMonth && mDate.getFullYear() === currentYear;
        }).length;

        this.thisMonthCountEl.textContent = `${thisMonthCount}건`;
    }

    renderList() {
        this.depositList.innerHTML = '';
        
        if (this.deposits.length === 0) {
            this.depositList.innerHTML = '<li class="deposit-item"><p style="color: var(--text-muted);">등록된 예금 내역이 없습니다.</p></li>';
            return;
        }

        this.deposits.forEach(deposit => {
            const li = document.createElement('li');
            li.className = 'deposit-item';
            li.innerHTML = `
                <div class="deposit-info">
                    <h4>${deposit.bank}</h4>
                    <div class="amount">${this.formatCurrency(deposit.amount)}</div>
                    <div class="dates">가입: ${this.formatDate(deposit.joinDate)} | 만기: ${this.formatDate(deposit.maturityDate)}</div>
                </div>
                <button class="btn-delete" data-id="${deposit.id}">삭제</button>
            `;
            
            li.querySelector('.btn-delete').addEventListener('click', (e) => {
                this.deleteDeposit(e.target.dataset.id);
                // 모달이 열려있다면 모달 내용도 업데이트
                if (!this.modal.classList.contains('hidden')) {
                    this.renderModalList(new Date(this.modal.dataset.currentDateStr));
                }
            });
            
            this.depositList.appendChild(li);
        });
    }

    renderCalendar() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        
        this.calendarMonthYear.textContent = `${year}년 ${month + 1}월`;
        this.calendarDays.innerHTML = '';

        const firstDayOfMonth = new Date(year, month, 1);
        const lastDayOfMonth = new Date(year, month + 1, 0);
        
        const firstDayWeekday = firstDayOfMonth.getDay();
        const daysInMonth = lastDayOfMonth.getDate();

        const today = new Date();
        const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

        // 이전 달의 빈 칸 채우기
        for (let i = 0; i < firstDayWeekday; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.className = 'calendar-day empty';
            this.calendarDays.appendChild(emptyDay);
        }

        // 이번 달 날짜 채우기
        for (let i = 1; i <= daysInMonth; i++) {
            const dayDiv = document.createElement('div');
            dayDiv.className = 'calendar-day';
            
            const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
            
            const dateNumber = document.createElement('span');
            dateNumber.className = 'date-number';
            dateNumber.textContent = i;
            dayDiv.appendChild(dateNumber);

            if (dateString === todayString) {
                dayDiv.classList.add('today');
            }

            // 해당 날짜의 만기 내역 찾기
            const maturities = this.deposits.filter(d => d.maturityDate === dateString);
            
            if (maturities.length > 0) {
                dayDiv.classList.add('has-maturity');
                const indicator = document.createElement('div');
                indicator.className = 'maturity-indicator';
                indicator.textContent = `${maturities.length}건`;
                dayDiv.appendChild(indicator);
                
                dayDiv.addEventListener('click', () => {
                    this.showModal(dateString, maturities);
                });
            }

            this.calendarDays.appendChild(dayDiv);
        }
    }

    showModal(dateString, maturities) {
        this.modal.dataset.currentDateStr = dateString;
        this.modalDateTitle.textContent = `${this.formatDate(dateString)} 만기 내역`;
        this.renderModalList(new Date(dateString));
        this.modal.classList.remove('hidden');
    }

    renderModalList(dateObj) {
        const dateString = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`;
        const maturities = this.deposits.filter(d => d.maturityDate === dateString);
        
        this.modalDepositList.innerHTML = '';
        
        if (maturities.length === 0) {
            this.modal.classList.add('hidden');
            return;
        }

        maturities.forEach(deposit => {
            const li = document.createElement('li');
            li.className = 'deposit-item';
            li.innerHTML = `
                <div class="deposit-info">
                    <h4>${deposit.bank}</h4>
                    <div class="amount">${this.formatCurrency(deposit.amount)}</div>
                    <div class="dates">가입: ${this.formatDate(deposit.joinDate)}</div>
                </div>
                <button class="btn-delete" data-id="${deposit.id}">삭제</button>
            `;
            
            li.querySelector('.btn-delete').addEventListener('click', (e) => {
                this.deleteDeposit(e.target.dataset.id);
                this.renderModalList(dateObj); // 리렌더링
            });
            
            this.modalDepositList.appendChild(li);
        });
    }
}

// 앱 초기화
document.addEventListener('DOMContentLoaded', () => {
    new DepositManager();
});
