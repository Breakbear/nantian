class QRCodeGenerator {
    constructor() {
        this.initElements();
        this.bindEvents();
        this.currentQRCode = null;
    }

    initElements() {
        this.textInput = document.getElementById('text-input');
        this.sizeInput = document.getElementById('size-input');
        this.sizeValue = document.getElementById('size-value');
        this.errorLevel = document.getElementById('error-level');
        this.fgColor = document.getElementById('fg-color');
        this.bgColor = document.getElementById('bg-color');
        this.generateBtn = document.getElementById('generate-btn');
        this.downloadBtn = document.getElementById('download-btn');
        this.clearBtn = document.getElementById('clear-btn');
        this.qrcodeContainer = document.getElementById('qrcode');
        this.presetBtns = document.querySelectorAll('.preset-btn');
    }

    bindEvents() {
        // 尺寸滑块事件
        this.sizeInput.addEventListener('input', (e) => {
            this.sizeValue.textContent = e.target.value + 'px';
        });

        // 生成按钮事件
        this.generateBtn.addEventListener('click', () => {
            this.generateQRCode();
        });

        // 下载按钮事件
        this.downloadBtn.addEventListener('click', () => {
            this.downloadQRCode();
        });

        // 清除按钮事件
        this.clearBtn.addEventListener('click', () => {
            this.clearQRCode();
        });

        // 预设按钮事件
        this.presetBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const text = e.target.getAttribute('data-text');
                this.textInput.value = text;
                this.generateQRCode();
            });
        });

        // 输入框回车事件
        this.textInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.generateQRCode();
            }
        });

        // 颜色改变时自动重新生成
        this.fgColor.addEventListener('change', () => {
            if (this.currentQRCode) {
                this.generateQRCode();
            }
        });

        this.bgColor.addEventListener('change', () => {
            if (this.currentQRCode) {
                this.generateQRCode();
            }
        });
    }

    generateQRCode() {
        const text = this.textInput.value.trim();
        
        if (!text) {
            this.showMessage('请输入要生成二维码的内容', 'error');
            return;
        }

        // 清除之前的二维码
        this.qrcodeContainer.innerHTML = '';

        const options = {
            width: parseInt(this.sizeInput.value),
            height: parseInt(this.sizeInput.value),
            color: {
                dark: this.fgColor.value,
                light: this.bgColor.value
            },
            errorCorrectionLevel: this.errorLevel.value,
            margin: 2
        };

        try {
            // 创建 canvas 元素
            const canvas = document.createElement('canvas');
            const size = parseInt(this.sizeInput.value);
            canvas.width = size;
            canvas.height = size;
            
            // 创建二维码对象
            const qr = qrcode(0, this.errorLevel.value);
            qr.addData(text);
            qr.make();
            
            // 绘制到 canvas
            const ctx = canvas.getContext('2d');
            const moduleCount = qr.getModuleCount();
            const cellSize = size / moduleCount;
            
            // 填充背景色
            ctx.fillStyle = this.bgColor.value;
            ctx.fillRect(0, 0, size, size);
            
            // 绘制二维码模块
            ctx.fillStyle = this.fgColor.value;
            for (let row = 0; row < moduleCount; row++) {
                for (let col = 0; col < moduleCount; col++) {
                    if (qr.isDark(row, col)) {
                        ctx.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
                    }
                }
            }
            
            // 添加动画效果
            canvas.classList.add('fade-in');
            this.qrcodeContainer.appendChild(canvas);
            
            this.currentQRCode = canvas;
            this.downloadBtn.disabled = false;
            
            this.showMessage('二维码生成成功！', 'success');
        } catch (error) {
            console.error(error);
            this.showMessage('生成二维码时发生错误', 'error');
        }
    }

    downloadQRCode() {
        if (!this.currentQRCode) {
            this.showMessage('请先生成二维码', 'error');
            return;
        }

        try {
            // 创建下载链接
            const link = document.createElement('a');
            link.download = 'qrcode.png';
            link.href = this.currentQRCode.toDataURL();
            
            // 触发下载
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            this.showMessage('二维码下载成功！', 'success');
        } catch (error) {
            console.error(error);
            this.showMessage('下载失败，请重试', 'error');
        }
    }

    clearQRCode() {
        this.qrcodeContainer.innerHTML = '';
        this.textInput.value = '';
        this.currentQRCode = null;
        this.downloadBtn.disabled = true;
        this.showMessage('已清除二维码', 'info');
    }

    showMessage(message, type = 'info') {
        // 移除之前的消息
        const existingMessage = document.querySelector('.message');
        if (existingMessage) {
            existingMessage.remove();
        }

        // 创建新消息
        const messageDiv = document.createElement('div');
        messageDiv.className = `message message-${type}`;
        messageDiv.textContent = message;
        
        // 添加样式
        Object.assign(messageDiv.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '12px 20px',
            borderRadius: '8px',
            color: 'white',
            fontWeight: '600',
            zIndex: '1000',
            animation: 'slideIn 0.3s ease-out',
            maxWidth: '300px'
        });

        // 根据类型设置背景色
        const colors = {
            success: '#28a745',
            error: '#dc3545',
            info: '#17a2b8'
        };
        messageDiv.style.backgroundColor = colors[type] || colors.info;

        document.body.appendChild(messageDiv);

        // 3秒后自动移除
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.style.animation = 'slideOut 0.3s ease-in';
                setTimeout(() => {
                    messageDiv.remove();
                }, 300);
            }
        }, 3000);
    }
}

// 添加动画样式
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    new QRCodeGenerator();
});