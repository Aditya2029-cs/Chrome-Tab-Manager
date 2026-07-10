const button = document.getElementById("getTab");
const result = document.getElementById("result");
const search = document.getElementById("search");

button.addEventListener("click", loadTabs);

async function loadTabs() {
    //all tabs
    const tabs = await chrome.tabs.query({
        currentWindow: true
    }); 

    result.innerHTML = ""; //Clears out whatever was previously inside the result element 
    
    let filteredTab=filterTabs(tabs);
    filteredTab=sortTabs(filteredTab);
    renderTabs(filteredTab);
}

function filterTabs(tabs){
     
    const searchText = search.value.toLowerCase();
    search.addEventListener("input", loadTabs);  // reloads tab everytime i type
    //for all filtered tab
    return tabs.filter( tab => tab.title.toLowerCase().includes(searchText) );
}

function renderTabs(tabs){

    for (const tab of tabs) {
    createTabElement(tab);
    }

}

function createTabElement(tab){
    
    const li = document.createElement("li");
    const buttonContainer = document.createElement("div");
    buttonContainer.className = "tab-buttons";

    //title of the website
    const title = document.createElement("span");
    title.textContent = tab.title;
    title.style.cursor = "pointer";
    title.addEventListener("click", async () => {
        await chrome.tabs.update(tab.id, {
            active: true
        });
    });

    // close button
    const closeBtn = document.createElement("button");
    closeBtn.textContent = "X";
    closeBtn.addEventListener("click", async () => {
       await chrome.tabs.remove(tab.id);
       loadTabs(); 
    });
     
    // pin button
    const pinBtn = document.createElement("button");
    pinBtn.textContent = tab.pinned ?  "Unpin" : "Pin";
    pinBtn.addEventListener("click", async () => {
        await chrome.tabs.update(tab.id, {
            pinned: !tab.pinned
        });
        loadTabs();
    });

    // favicon image
    const icon = document.createElement("img");
    icon.src = tab.favIconUrl;
    icon.width = 16;
    icon.height = 16;  

    // All the append functions
    li.appendChild(icon);
    li.appendChild(title);
    buttonContainer.appendChild(pinBtn);
    buttonContainer.appendChild(closeBtn);
    li.appendChild(buttonContainer);
    result.appendChild(li);

}
function sortTabs(tabs) {
    return tabs.sort((a, b) => a.title.localeCompare(b.title));
}