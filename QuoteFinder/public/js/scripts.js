// Add a click listener to every author link
let authorLinks = document.querySelectorAll(".authorLink");
for (let link of authorLinks) {
    link.addEventListener("click", getAuthorInfo);
}

async function getAuthorInfo(event) {
    event.preventDefault();

    let myModal = bootstrap.Modal.getOrCreateInstance(document.getElementById('authorModal'));
    myModal.show();

    let authorInfo = document.querySelector("#authorInfo");
    authorInfo.innerHTML = "Loading...";

    let url = `/api/author/${this.id}`;
    let response = await fetch(url);
    let data = await response.json();
    let author = data[0];

    authorInfo.innerHTML = `
        <div class="text-center mb-3">
            <img src="${author.portrait}" alt="Portrait of ${author.firstName} ${author.lastName}" class="author-portrait">
        </div>
        <h2 class="h4 text-center">${author.firstName} ${author.lastName}</h2>
        <p class="text-center text-muted">${author.profession} &middot; ${author.country}</p>
        <p><strong>Born:</strong> ${formatDate(author.dob)}<br>
           <strong>Died:</strong> ${formatDate(author.dod)}<br>
           <strong>Sex:</strong> ${author.sex}</p>
        <p>${author.biography}</p>
    `;
}

// Turns "1879-03-14T08:00:00.000Z" into "March 14, 1879"
function formatDate(dateString) {
    if (!dateString) {
        return "N/A";
    }
    let date = new Date(dateString);
    return date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}