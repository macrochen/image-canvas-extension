        const canvas = document.getElementById('canvas');
        const contentWrapper = document.getElementById('content-wrapper');
        const instructions = document.getElementById('instructions');
        const clearBtn = document.getElementById('clear-btn');
        const zoomSlider = document.getElementById('zoom-slider');
        const zoomLevelText = document.getElementById('zoom-level');
        
        let zIndexCounter = 1;
        let currentZoom = 1;

        // 缩放控制
        zoomSlider.oninput = () => {
            currentZoom = parseFloat(zoomSlider.value);
            contentWrapper.style.transform = `scale(${currentZoom})`;
            zoomLevelText.textContent = Math.round(currentZoom * 100) + '%';
        };

        // 清空画布功能
        clearBtn.onclick = () => {
            if (contentWrapper.children.length > 0) {
                if (confirm('是否清空画布上的所有内容？')) {
                    contentWrapper.innerHTML = '';
                    instructions.style.opacity = '1';
                    zIndexCounter = 1;
                }
            }
        };

        // 处理粘贴事件
        window.addEventListener('paste', function(e) {
            const items = (e.clipboardData || e.originalEvent.clipboardData).items;
            let handled = false;

            for (let i = 0; i < items.length; i++) {
                // 处理图片
                if (items[i].type.indexOf('image') !== -1) {
                    const blob = items[i].getAsFile();
                    const reader = new FileReader();
                    
                    reader.onload = function(event) {
                        createImageElement(event.target.result);
                    };
                    
                    reader.readAsDataURL(blob);
                    handled = true;
                } 
                // 处理文字 (仅在没有处理图片或明确是纯文本时)
                else if (items[i].type === 'text/plain') {
                    items[i].getAsString(function(text) {
                        // 如果同时有图片和文字，优先处理图片（常见于某些App复制）
                        // 或者如果只有文字，则创建文本框
                        if (text.trim()) {
                            createTextElement(text);
                        }
                    });
                    handled = true;
                }
            }

            if (handled) {
                instructions.style.opacity = '0';
            }
        });

        function createContainer(className) {
            const container = document.createElement('div');
            container.className = className;
            container.style.zIndex = zIndexCounter++;
            
            const x = Math.random() * (window.innerWidth - 300);
            const y = Math.random() * (window.innerHeight - 200);
            container.style.left = x + 'px';
            container.style.top = y + 'px';

            const deleteBtn = document.createElement('div');
            deleteBtn.className = 'delete-btn';
            deleteBtn.innerHTML = '×';
            deleteBtn.onclick = (e) => {
                e.stopPropagation();
                container.remove();
            };

            container.appendChild(deleteBtn);
            makeDraggable(container);
            return container;
        }

        function createImageElement(src) {
            const container = createContainer('pasted-image-container');
            const img = document.createElement('img');
            img.src = src;
            
            img.onload = () => {
                const initialWidth = Math.min(img.naturalWidth, 600);
                container.style.width = initialWidth + 'px';
            };

            const handleBR = document.createElement('div');
            handleBR.className = 'resize-handle br';
            
            const handleTL = document.createElement('div');
            handleTL.className = 'resize-handle tl';
            
            container.appendChild(img);
            container.appendChild(handleBR);
            container.appendChild(handleTL);
            contentWrapper.appendChild(container);

            makeResizable(container, handleBR, 'br');
            makeResizable(container, handleTL, 'tl');
        }

        function createTextElement(text) {
            const container = createContainer('pasted-text-container');
            const content = document.createElement('div');
            content.textContent = text;
            container.appendChild(content);
            contentWrapper.appendChild(container);
        }

        function makeResizable(el, handle, type) {
            let isResizing = false;
            let startX, startY, startWidth, startLeft, startTop;

            handle.addEventListener('mousedown', function(e) {
                isResizing = true;
                startX = e.clientX;
                startY = e.clientY;
                startWidth = el.offsetWidth;
                startLeft = el.offsetLeft;
                startTop = el.offsetTop;
                e.stopPropagation();
                e.preventDefault();
            });

            document.addEventListener('mousemove', function(e) {
                if (!isResizing) return;
                
                if (type === 'br') {
                    const newWidth = startWidth + (e.clientX - startX) / currentZoom;
                    if (newWidth > 50) {
                        el.style.width = newWidth + 'px';
                    }
                } else if (type === 'tl') {
                    const diffX = (startX - e.clientX) / currentZoom;
                    const newWidth = startWidth + diffX;
                    if (newWidth > 50) {
                        const ratio = el.offsetHeight / el.offsetWidth;
                        const diffY = diffX * ratio;
                        
                        el.style.width = newWidth + 'px';
                        el.style.left = (startLeft - diffX) + 'px';
                        el.style.top = (startTop - diffY) + 'px';
                    }
                }
            });

            document.addEventListener('mouseup', function() {
                isResizing = false;
            });
        }

        function makeDraggable(el) {
            let isDragging = false;
            let startMouseX, startMouseY, startLeft, startTop;

            el.addEventListener('mousedown', function(e) {
                isDragging = true;
                // 点击时置顶
                el.style.zIndex = zIndexCounter++;
                
                startMouseX = e.clientX;
                startMouseY = e.clientY;
                startLeft = parseFloat(el.style.left) || 0;
                startTop = parseFloat(el.style.top) || 0;
                
                el.style.transition = 'none';
                e.preventDefault();
            });

            document.addEventListener('mousemove', function(e) {
                if (!isDragging) return;
                
                const dx = (e.clientX - startMouseX) / currentZoom;
                const dy = (e.clientY - startMouseY) / currentZoom;
                
                el.style.left = (startLeft + dx) + 'px';
                el.style.top = (startTop + dy) + 'px';
            });

            document.addEventListener('mouseup', function() {
                if (isDragging) {
                    isDragging = false;
                    el.style.transition = '';
                }
            });
        }
