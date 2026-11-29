

const images = [
    { id: 1, title: "Mountain Paradise", category: "nature", photo: "1464822759023-fed622ff2c3b" },
    { id: 2, title: "Green Forest", category: "nature", photo: "1441974231531-c6227db76b6e" },
    { id: 3, title: "Beautiful Lake", category: "nature", photo: "1470770841072-f978cf4d019e" },
    { id: 4, title: "Ocean Waves", category: "nature", photo: "1500375592092-40eb2168fd21" },
    { id: 5, title: "Paris City", category: "travel", photo: "1502602898657-3e91760cbb34" },
    { id: 6, title: "Tropical Beach", category: "travel", photo: "1507525428034-b723cf961d3e" },
    { id: 7, title: "New York", category: "travel", photo: "1485871981521-5b1fd3805eee" },
    { id: 8, title: "Desert Adventure", category: "travel", photo: "1509316785289-025f5b846b35" },
    { id: 9, title: "Cute Cat", category: "animals", photo: "1514888286974-6c03e2ca1dba" },
    { id: 10, title: "Happy Dog", category: "animals", photo: "1543466835-00a7907e9de1" },
    { id: 11, title: "Wild Lion", category: "animals", photo: "1546182990-dffeafbe841d" },
    { id: 12, title: "Beautiful Bird", category: "animals", photo: "1444464666168-49d633b86797" },
    { id: 13, title: "Modern Building", category: "architecture", photo: "1486406146926-c627a92ad1ab" },
    { id: 14, title: "Architectural Beauty", category: "architecture", photo: "1487958449943-2429e8be8625" },
    { id: 15, title: "Urban Architecture", category: "architecture", photo: "1511818966892-d7d671e672a2" },
    { id: 16, title: "Pink Flowers", category: "flowers", photo: "1490750967868-88aa4486c946" },
    { id: 17, title: "Beautiful Roses", category: "flowers", photo: "1518895949257-7621c3c786d7" },
    { id: 18, title: "Sunflowers", category: "flowers", photo: "1470509037663-253afd7f0f51" }
];

const gallery = document.getElementById("gallery");
const searchInput = document.getElementById("searchInput");
const imageCount = document.getElementById("imageCount");
const emptyState = document.getElementById("emptyState");
const filterButtons = document.querySelectorAll(".filter-btn");
const favoriteBtn = document.getElementById("favoriteBtn");
const themeBtn = document.getElementById("themeBtn");
const slideshowBtn = document.getElementById("slideshowBtn");

const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const imageTitle = document.getElementById("imageTitle");
const imageCategory = document.getElementById("imageCategory");
const imagePosition = document.getElementById("imagePosition");

let selectedCategory = "all";
let showFavorites = false;
let filteredImages = [];
let currentIndex = 0;
let slideshowInterval = null;

let favorites = JSON.parse(
    localStorage.getItem("pixelVistaFavorites") || "[]"
);

function imageURL(image, width = 800) {
    return `https://images.unsplash.com/photo-${image.photo}?auto=format&fit=crop&w=${width}&q=85`;
}

function renderGallery() {
    const search = searchInput.value.toLowerCase().trim();

    filteredImages = images.filter(image => {
        const categoryMatch =
            selectedCategory === "all" ||
            image.category === selectedCategory;

        const searchMatch =
            image.title.toLowerCase().includes(search) ||
            image.category.includes(search);

        const favoriteMatch =
            !showFavorites || favorites.includes(image.id);

        return categoryMatch && searchMatch && favoriteMatch;
    });

    gallery.innerHTML = "";

    imageCount.textContent =
        `${filteredImages.length} ${filteredImages.length === 1 ? "image" : "images"}`;

    emptyState.hidden = filteredImages.length !== 0;
    slideshowBtn.disabled = filteredImages.length === 0;

    filteredImages.forEach((image, index) => {
        const card = document.createElement("div");

        card.className = "image-card";
        card.tabIndex = 0;

        const isFavorite = favorites.includes(image.id);

        card.innerHTML = `
            <img src="${imageURL(image)}"
                 alt="${image.title}"
                 loading="lazy">

            <button class="favorite-icon ${isFavorite ? "active" : ""}"
                    aria-label="Toggle favorite"
                    aria-pressed="${isFavorite}">
                ${isFavorite ? "♥" : "♡"}
            </button>

            <div class="card-overlay">
                <h3>${image.title}</h3>
                <p>${image.category}</p>
            </div>
        `;

        card.addEventListener("click", () => {
            openLightbox(index);
        });

        card.addEventListener("keydown", event => {
            if (event.target === card &&
                (event.key === "Enter" || event.key === " ")) {
                event.preventDefault();
                openLightbox(index);
            }
        });

        card.querySelector(".favorite-icon")
            .addEventListener("click", event => {
                event.stopPropagation();
                toggleFavorite(image.id);
            });

        gallery.appendChild(card);
    });

    favoriteBtn.textContent = `♡ Favorites (${favorites.length})`;
}

function toggleFavorite(id) {
    if (favorites.includes(id)) {
        favorites = favorites.filter(item => item !== id);
    } else {
        favorites.push(id);
    }

    localStorage.setItem(
        "pixelVistaFavorites",
        JSON.stringify(favorites)
    );

    renderGallery();
}

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");
        selectedCategory = button.dataset.category;

        renderGallery();
    });
});

searchInput.addEventListener("input", renderGallery);

favoriteBtn.addEventListener("click", () => {
    showFavorites = !showFavorites;

    favoriteBtn.classList.toggle("active", showFavorites);

    renderGallery();
});

function updateThemeButton() {
    themeBtn.textContent =
        document.body.classList.contains("light-mode")
            ? "🌙"
            : "☀️";
}

if (localStorage.getItem("pixelVistaTheme") === "light") {
    document.body.classList.add("light-mode");
}

updateThemeButton();

themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("light-mode");

    localStorage.setItem(
        "pixelVistaTheme",
        document.body.classList.contains("light-mode")
            ? "light"
            : "dark"
    );

    updateThemeButton();
});

function openLightbox(index) {
    if (filteredImages.length === 0) return;

    currentIndex = index;

    lightbox.hidden = false;
    document.body.style.overflow = "hidden";

    updateLightbox();
}

function updateLightbox() {
    const image = filteredImages[currentIndex];

    lightboxImage.src = imageURL(image, 1600);
    lightboxImage.alt = image.title;
    imageTitle.textContent = image.title;
    imageCategory.textContent = image.category;

    imagePosition.textContent =
        `${currentIndex + 1} / ${filteredImages.length}`;
}

function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";

    clearInterval(slideshowInterval);
    slideshowInterval = null;
}

function nextImage() {
    if (filteredImages.length === 0) return;

    currentIndex =
        (currentIndex + 1) % filteredImages.length;

    updateLightbox();
}

function previousImage() {
    if (filteredImages.length === 0) return;

    currentIndex =
        (currentIndex - 1 + filteredImages.length)
        % filteredImages.length;

    updateLightbox();
}

document.getElementById("closeBtn")
    .addEventListener("click", closeLightbox);

document.getElementById("nextBtn")
    .addEventListener("click", nextImage);

document.getElementById("prevBtn")
    .addEventListener("click", previousImage);

lightbox.addEventListener("click", event => {
    if (event.target === lightbox) {
        closeLightbox();
    }
});

slideshowBtn.addEventListener("click", () => {
    if (filteredImages.length === 0) return;

    clearInterval(slideshowInterval);

    openLightbox(0);

    slideshowInterval = setInterval(nextImage, 3000);
});

document.addEventListener("keydown", event => {
    if (lightbox.hidden) return;

    if (event.key === "Escape") {
        closeLightbox();
    }

    if (event.key === "ArrowRight") {
        nextImage();
    }

    if (event.key === "ArrowLeft") {
        previousImage();
    }
});

renderGallery();

const randomBtn = document.getElementById("randomBtn");
const zoomInBtn = document.getElementById("zoomInBtn");
const zoomOutBtn = document.getElementById("zoomOutBtn");
const downloadBtn = document.getElementById("downloadBtn");
const pauseBtn = document.getElementById("pauseBtn");
const backToTop = document.getElementById("backToTop");

let zoomLevel = 1;

function updateStatistics() {
    document.getElementById("totalImages").textContent =
        images.length;

    document.getElementById("totalCategories").textContent =
        new Set(images.map(image => image.category)).size;

    document.getElementById("totalFavorites").textContent =
        favorites.length;

    randomBtn.disabled = filteredImages.length === 0;
}

const originalRenderGallery = renderGallery;

renderGallery = function () {
    originalRenderGallery();
    updateStatistics();
};

randomBtn.addEventListener("click", () => {
    if (filteredImages.length === 0) return;

    const randomIndex = Math.floor(
        Math.random() * filteredImages.length
    );

    openLightbox(randomIndex);
});

function resetZoom() {
    zoomLevel = 1;
    lightboxImage.style.transform = "scale(1)";
}

const originalUpdateLightbox = updateLightbox;

updateLightbox = function () {
    originalUpdateLightbox();
    resetZoom();
};

zoomInBtn.addEventListener("click", () => {
    zoomLevel = Math.min(zoomLevel + 0.2, 2);

    lightboxImage.style.transform =
        `scale(${zoomLevel})`;
});

zoomOutBtn.addEventListener("click", () => {
    zoomLevel = Math.max(zoomLevel - 0.2, 1);

    lightboxImage.style.transform =
        `scale(${zoomLevel})`;
});

downloadBtn.addEventListener("click", async () => {
    const image = filteredImages[currentIndex];

    if (!image) return;

    downloadBtn.disabled = true;
    downloadBtn.textContent = "Downloading...";

    try {
        const response = await fetch(imageURL(image, 1600));

        if (!response.ok) {
            throw new Error("Download failed");
        }

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download =
            image.title.replace(/\s+/g, "-") + ".jpg";

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);

    } catch (error) {
        alert("Download unavailable. Opening original image.");

        window.open(
            imageURL(image, 1600),
            "_blank",
            "noopener,noreferrer"
        );
    } finally {
        downloadBtn.disabled = false;
        downloadBtn.textContent = "⬇ Download";
    }
});

pauseBtn.addEventListener("click", () => {
    if (slideshowInterval !== null) {
        clearInterval(slideshowInterval);
        slideshowInterval = null;

        pauseBtn.textContent = "▶ Play";
    } else {
        slideshowInterval = setInterval(nextImage, 3000);

        pauseBtn.textContent = "⏸ Pause";
    }
});

slideshowBtn.addEventListener("click", () => {
    if (filteredImages.length > 0) {
        pauseBtn.textContent = "⏸ Pause";
    }
});

const originalOpenLightbox = openLightbox;

openLightbox = function (index) {
    originalOpenLightbox(index);

    pauseBtn.textContent =
        slideshowInterval !== null
            ? "⏸ Pause"
            : "▶ Play";
};

window.addEventListener("scroll", () => {
    backToTop.hidden = window.scrollY < 400;
});

backToTop.addEventListener("click", () => {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

updateStatistics();

backToTop.hidden = window.scrollY < 400;
