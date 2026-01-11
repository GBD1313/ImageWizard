const apiKey = 'tVDhaMBDIUBlmQqNrJmHe-70bBS9j_0ci_haXvBbqS8';
const imageContainer = document.getElementById('image-container');
const prevPageButton = document.getElementById('prev-page');
const nextPageButton = document.getElementById('next-page');
const searchInput = document.getElementById('search-input');
const searchButton = document.getElementById('search-button');

let currentPage = 1;
let currentQuery = '';

async function fetchImages(page, query = '') {
    const url = query
        ? `https://api.unsplash.com/search/photos?page=${page}&per_page=24&query=${query}&client_id=${apiKey}`
        : `https://api.unsplash.com/photos?page=${page}&per_page=24&order_by=latest&client_id=${apiKey}`;
    const response = await fetch(url);
    const data = await response.json();
if (!response.ok || !data) {
    throw new Error('Failed to fetch images');
}
return query ? data.results : data;

}

function renderImages(images) {

    const maxDescriptionLength = 80;

    imageContainer.innerHTML = '';
    images.forEach(image => {
        const col = document.createElement('div');
        col.className = 'col-lg-3 col-md-4 col-sm-6 mb-4';

        const card = document.createElement('div');
        card.className = 'card';

        const imgElement = document.createElement('img');
        imgElement.src = image.urls.small;
        imgElement.alt = image.alt_description || 'Unsplash Image';
        imgElement.className = 'card-img-top';

        const cardBody = document.createElement('div');
        cardBody.className = 'card-body';

        const author = document.createElement('p');
        author.className = 'author';
        author.textContent = image.user.name;

        const cardText = document.createElement('div');
        cardText.className = 'card-text';

        // Limitar a descrição ao máximo de caracteres
        let descriptionText = image.description || 'No description available';
        if (descriptionText.length > maxDescriptionLength) {
            descriptionText = descriptionText.slice(0, maxDescriptionLength) + '...'; // Adiciona reticências
        }

        const description = document.createElement('p');
        description.className = 'description';
        description.textContent = descriptionText;

        const downloadButton = document.createElement('a');
        downloadButton.href = image.links.download;
        downloadButton.textContent = 'Download';
        downloadButton.target = '_blank';
        downloadButton.className = 'btn btn-success btn-sm me-2';

        
        cardBody.appendChild(cardText);
        cardText.appendChild(author);
        cardText.appendChild(description);
        cardBody.appendChild(downloadButton);
        card.appendChild(imgElement);
        card.appendChild(cardBody);
        col.appendChild(card);
        imageContainer.appendChild(col);
    });
}

async function loadImages() {
    try {
        const images = await fetchImages(currentPage, currentQuery);

        if (images.length === 0) { // Verifica se não há imagens
            imageContainer.innerHTML = '<p class="text-warning text-center">No results found. Please try another search.</p>';
            prevPageButton.disabled = true; // Desativa o botão "Previous"
            nextPageButton.disabled = true; // Desativa o botão "Next"
            return;
        }

        renderImages(images);
        prevPageButton.disabled = currentPage === 1;
        nextPageButton.disabled = images.length < 24; // Desativa "Next" se não houver mais imagens para carregar
    } catch (error) {
        console.error('Error fetching images:', error);
        imageContainer.innerHTML = '<p class="text-danger">Error loading images. Please try again later.</p>';
    }
}


searchButton.addEventListener('click', () => {
    currentQuery = searchInput.value.trim();
    if (currentQuery === '') {
        alert('Please enter a search term!');
        return;
    }
    currentPage = 1;
    loadImages();
});

searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        e.preventDefault(); // Impede o comportamento padrão do Enter
        currentQuery = searchInput.value.trim();

        if (currentQuery === '') {
            alert('Please enter a search term!');
            return;
        }

        currentPage = 1; // Reseta para a primeira página
        loadImages(); // Carrega as imagens
    }
});



prevPageButton.addEventListener('click', () => {
    if (currentPage > 1) {
        currentPage--;
        loadImages();
    }
});

nextPageButton.addEventListener('click', () => {
    currentPage++;
    loadImages();
});

// Load images on page load
loadImages();
