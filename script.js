const num1Input = document.getElementById('num1');
const num2Input = document.getElementById('num2');
const calculateBtn = document.getElementById('calculateBtn');
const resetBtn = document.getElementById('resetBtn');
const animationArea = document.getElementById('animationArea');
const firstNumArea = document.getElementById('firstNumArea');
const secondNumArea = document.getElementById('secondNumArea');
const resultDisplay = document.getElementById('resultDisplay');
const resultValue = document.getElementById('resultValue');
const speedSlowBtn = document.getElementById('speedSlow');
const speedNormalBtn = document.getElementById('speedNormal');
const speedFastBtn = document.getElementById('speedFast');

let animationInProgress = false;
let animationSpeed = 1000; // 기본 1초 (보통 속도)

// 페이지 로드 시 원들을 미리 표시
function updateCircles() {
    if (animationInProgress) return;
    
    const num1 = parseInt(num1Input.value) || 0;
    const num2 = parseInt(num2Input.value) || 0;
    
    // 초기화
    firstNumArea.innerHTML = '';
    secondNumArea.innerHTML = '';
    resultDisplay.classList.remove('show');
    resultDisplay.textContent = '';
    
    // 절댓값 계산
    const absNum1 = Math.abs(num1);
    const absNum2 = Math.abs(num2);
    
    // 첫 번째 수 원들 (왼쪽 영역에 배치)
    for (let i = 0; i < absNum1; i++) {
        const circle = document.createElement('div');
        circle.className = num1 >= 0 ? 'circle positive' : 'circle negative';
        firstNumArea.appendChild(circle);
    }
    
    // 두 번째 수 원들 (오른쪽 영역에 배치)
    for (let i = 0; i < absNum2; i++) {
        const circle = document.createElement('div');
        circle.className = num2 >= 0 ? 'circle positive' : 'circle negative';
        secondNumArea.appendChild(circle);
    }
    
    const result = num1 + num2;
    resultValue.textContent = result;
}

// 입력값 변경 시 원들 업데이트
num1Input.addEventListener('input', updateCircles);
num2Input.addEventListener('input', updateCircles);

// 속도 조절 버튼 이벤트
speedSlowBtn.addEventListener('click', () => {
    animationSpeed = 2000; // 2초
    speedSlowBtn.classList.add('active');
    speedNormalBtn.classList.remove('active');
    speedFastBtn.classList.remove('active');
});

speedNormalBtn.addEventListener('click', () => {
    animationSpeed = 1000; // 1초
    speedSlowBtn.classList.remove('active');
    speedNormalBtn.classList.add('active');
    speedFastBtn.classList.remove('active');
});

speedFastBtn.addEventListener('click', () => {
    animationSpeed = 500; // 0.5초
    speedSlowBtn.classList.remove('active');
    speedNormalBtn.classList.remove('active');
    speedFastBtn.classList.add('active');
});

// 초기 로드 시 원들 표시
updateCircles();

// 다시하기 버튼 이벤트
resetBtn.addEventListener('click', () => {
    // 애니메이션 중단
    animationInProgress = false;
    calculateBtn.disabled = false;
    
    // 입력값 초기화
    num1Input.value = 5;
    num2Input.value = -3;
    
    // 원들 업데이트
    updateCircles();
});

calculateBtn.addEventListener('click', () => {
    if (animationInProgress) return;
    
    const num1 = parseInt(num1Input.value) || 0;
    const num2 = parseInt(num2Input.value) || 0;
    const result = num1 + num2;
    
    startAnimation(num1, num2, result);
});

function startAnimation(num1, num2, result) {
    animationInProgress = true;
    calculateBtn.disabled = true;
    
    resultDisplay.classList.remove('show');
    resultDisplay.textContent = '';
    resultValue.textContent = result;
    
    // 절댓값 계산
    const absNum1 = Math.abs(num1);
    const absNum2 = Math.abs(num2);
    
    // 기존 원들을 배열로 변환
    const firstNumCirclesArray = Array.from(firstNumArea.children);
    const secondNumCirclesArray = Array.from(secondNumArea.children);
    const circles = [];
    
    firstNumCirclesArray.forEach((circle, index) => {
        const type = circle.classList.contains('positive') ? 'positive' : 'negative';
        circles.push({ element: circle, type: type, area: 'first', index: index });
    });
    
    secondNumCirclesArray.forEach((circle, index) => {
        const type = circle.classList.contains('positive') ? 'positive' : 'negative';
        circles.push({ element: circle, type: type, area: 'second', index: index });
    });
    
    // 충돌 및 상쇄 애니메이션 (양수와 음수가 만날 때)
    const firstIsPositive = num1 > 0;
    const firstIsNegative = num1 < 0;
    const secondIsPositive = num2 > 0;
    const secondIsNegative = num2 < 0;
    
    if ((firstIsPositive && secondIsNegative) || (firstIsNegative && secondIsPositive)) {
        const cancelCount = Math.min(absNum1, absNum2);
        
        // 중앙에서 만나는 부분부터 상쇄
        // 첫 번째 수는 오른쪽 끝에서, 두 번째 수는 왼쪽 끝에서 시작하여 중앙에서 만남
        const firstCircles = circles.filter(c => c.area === 'first').sort((a, b) => b.index - a.index); // 오른쪽부터
        const secondCircles = circles.filter(c => c.area === 'second').sort((a, b) => a.index - b.index); // 왼쪽부터
        
        for (let i = 0; i < cancelCount; i++) {
            setTimeout(() => {
                const firstCircle = firstCircles[i];
                const secondCircle = secondCircles[i];
                
                if (firstCircle && secondCircle) {
                    firstCircle.cancelled = true;
                    secondCircle.cancelled = true;
                    
                    // 대각선 그리기
                    firstCircle.element.classList.add('cancelled');
                    secondCircle.element.classList.add('cancelled');
                    
                    // 펑펑 터지는 애니메이션
                    setTimeout(() => {
                        firstCircle.element.classList.add('exploding');
                        secondCircle.element.classList.add('exploding');
                        
                        setTimeout(() => {
                            firstCircle.element.remove();
                            secondCircle.element.remove();
                        }, 400);
                    }, 300);
                }
            }, i * animationSpeed); // 설정된 속도로 펑펑
        }
        
        // 남은 원들 처리
        setTimeout(() => {
            const remainingCircles = circles.filter(c => !c.cancelled);
            if (remainingCircles.length > 0) {
                remainingCircles.forEach(circle => {
                    circle.element.style.transform = 'scale(1.1)';
                    setTimeout(() => {
                        circle.element.style.transform = 'scale(1)';
                    }, 200);
                });
            }
            
            // 결과 표시
            setTimeout(() => {
                resultDisplay.textContent = `결과: ${result}`;
                resultDisplay.style.color = result > 0 ? '#ff0000' : result < 0 ? '#0066ff' : '#333';
                resultDisplay.classList.add('show');
                
                setTimeout(() => {
                    animationInProgress = false;
                    calculateBtn.disabled = false;
                }, 500);
            }, 300);
        }, cancelCount * animationSpeed + 500);
    } else {
        // 같은 부호이거나 0인 경우
        setTimeout(() => {
            circles.forEach(circle => {
                circle.element.style.transform = 'scale(1.1)';
                setTimeout(() => {
                    circle.element.style.transform = 'scale(1)';
                }, 200);
            });
            
            setTimeout(() => {
                resultDisplay.textContent = `결과: ${result}`;
                resultDisplay.style.color = result > 0 ? '#ff0000' : result < 0 ? '#0066ff' : '#333';
                resultDisplay.classList.add('show');
                
                setTimeout(() => {
                    animationInProgress = false;
                    calculateBtn.disabled = false;
                }, 500);
            }, 300);
        }, 500);
    }
}

// 엔터키로도 계산 가능
num1Input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') calculateBtn.click();
});

num2Input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') calculateBtn.click();
});
