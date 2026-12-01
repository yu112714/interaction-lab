
function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.getElementById(pageId).classList.add("active");

    window.scrollTo(0, 0);
}


const missions = [
    "好きな色を一つ見つけてみよう。",
    "何かに似ている形を探してみよう。",
    "少しだけ立ち止まって、周りの音を聞いてみよう。",
    "普段は見ない足元を眺めてみよう。",
    "今日の空を一枚撮ってみよう。",
    "小さな季節の変化を見つけてみよう。",
    "面白い形の影を探してみよう。",
    "いつも通り過ぎているものに注目してみよう。",
    "今いる場所で一番好きな風景を探してみよう。",
    "自然の中にある模様を見つけてみよう。",
    "少しだけ上を向いて歩いてみよう。",
    "誰かに見せたくなる風景を探してみよう。"
];

let lastMission = -1;

function newMission() {
    let index;

    do {
        index = Math.floor(Math.random() * missions.length);
    } while (index === lastMission);

    lastMission = index;

    document.getElementById("mission-text").textContent =
        missions[index];

    document.querySelector("#mission-content .action-button")
        .textContent = "別のお題を引く";
}


const colorInput = document.getElementById("color-input");

colorInput.addEventListener("change", function () {
    const file = this.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = function (event) {
        const img = new Image();

        img.onload = function () {
            document.getElementById("color-preview").src =
                img.src;

            extractColors(img);

            document.getElementById("color-result").hidden =
                false;
        };

        img.src = event.target.result;
    };

    reader.readAsDataURL(file);
});

function extractColors(img) {
    const canvas = document.getElementById("color-canvas");
    const ctx = canvas.getContext("2d");

    const scale = Math.min(
        100 / img.width,
        100 / img.height,
        1
    );

    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));

    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const pixels = ctx.getImageData(
        0, 0, canvas.width, canvas.height
    ).data;

    const colors = {};

    for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 3] < 128) continue;

        const r = Math.min(255, Math.round(pixels[i] / 32) * 32);
        const g = Math.min(255, Math.round(pixels[i + 1] / 32) * 32);
        const b = Math.min(255, Math.round(pixels[i + 2] / 32) * 32);

        const key = `${r},${g},${b}`;
        colors[key] = (colors[key] || 0) + 1;
    }

    const sorted = Object.entries(colors)
        .sort((a, b) => b[1] - a[1]);

    const selected = [];

    for (const [key] of sorted) {
        const rgb = key.split(",").map(Number);

        const different = selected.every(color => {
            const distance = Math.hypot(
                color[0] - rgb[0],
                color[1] - rgb[1],
                color[2] - rgb[2]
            );

            return distance > 55;
        });

        if (different) selected.push(rgb);
        if (selected.length === 5) break;
    }

    for (const [key] of sorted) {
        if (selected.length === 5) break;

        const rgb = key.split(",").map(Number);

        if (!selected.some(c => c.join(",") === key)) {
            selected.push(rgb);
        }
    }

    const palette = document.getElementById("palette");
    palette.innerHTML = "";

    selected.forEach(rgb => {
        const hex = "#" + rgb.map(value =>
            value.toString(16).padStart(2, "0")
        ).join("").toUpperCase();

        const swatch = document.createElement("div");
        swatch.className = "color-swatch";

        swatch.innerHTML = `
            <div class="color-sample"
                 style="background: ${hex}"></div>
            <p class="color-code">${hex}</p>
        `;

        palette.appendChild(swatch);
    });
}


const windowInput = document.getElementById("window-input");
const windowImage = document.getElementById("window-image");
const windowFrame = document.getElementById("window-frame");

let imageX = 0;
let imageY = 0;
let dragging = false;
let startX = 0;
let startY = 0;

windowInput.addEventListener("change", function () {
    const file = this.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = function (event) {
        windowImage.onload = function () {
            document.getElementById("window-result").hidden =
                false;

            const size = windowFrame.clientWidth;

            const scale = Math.max(
                size / windowImage.naturalWidth,
                size / windowImage.naturalHeight
            ) * 1.4;

            windowImage.style.width =
                windowImage.naturalWidth * scale + "px";

            windowImage.style.height =
                windowImage.naturalHeight * scale + "px";

            imageX = (size - windowImage.offsetWidth) / 2;
            imageY = (size - windowImage.offsetHeight) / 2;

            updateWindowImage();
        };

        windowImage.src = event.target.result;
    };

    reader.readAsDataURL(file);
});

function changeShape(shape) {
    windowFrame.className = "shape-" + shape;
}

function updateWindowImage() {
    const minX = Math.min(
        0, windowFrame.clientWidth - windowImage.offsetWidth
    );

    const minY = Math.min(
        0, windowFrame.clientHeight - windowImage.offsetHeight
    );

    imageX = Math.max(minX, Math.min(0, imageX));
    imageY = Math.max(minY, Math.min(0, imageY));

    windowImage.style.left = imageX + "px";
    windowImage.style.top = imageY + "px";
}

windowFrame.addEventListener("pointerdown", function (event) {
    dragging = true;

    startX = event.clientX - imageX;
    startY = event.clientY - imageY;

    windowFrame.setPointerCapture(event.pointerId);
});

windowFrame.addEventListener("pointermove", function (event) {
    if (!dragging) return;

    imageX = event.clientX - startX;
    imageY = event.clientY - startY;

    updateWindowImage();
});

windowFrame.addEventListener("pointerup", function () {
    dragging = false;
});

windowFrame.addEventListener("pointercancel", function () {
    dragging = false;
});
