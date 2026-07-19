const button = document.getElementById("getTab");
const result = document.getElementById("result");
const search = document.getElementById("search");
let selectedTabs = [];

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

    //checkbox
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.addEventListener("change", (e) => {
        if (e.target.checked) {
            selectedTabs.push(tab);
        } else {
            selectedTabs = selectedTabs.filter(t => t.id !== tab.id);                 // doubt !!!!
        }
    });

    // All the append functions
    li.appendChild(icon);
    li.appendChild(title);
    li.appendChild(checkbox);
    buttonContainer.appendChild(pinBtn);
    buttonContainer.appendChild(closeBtn);
    li.appendChild(buttonContainer);
    result.appendChild(li);

}
function sortTabs(tabs) {
    return tabs.sort((a, b) => a.title.localeCompare(b.title));
}

    //saving workspace to local storage
    const workspaceName = document.getElementById("workspaceName");    //getting the prev data so it won't vanish
    const saveWorkspace = document.getElementById("saveWorkspace");

    saveWorkspace.addEventListener("click", async () => {
    const name = workspaceName.value.trim();                           // Get the name typed by the user
    if (name === "") {
        alert("Please enter a workspace name.");
        return;
    }
    const data = await chrome.storage.local.get("workspaces");          // Read existing workspaces from Chrome Storage
    console.log(data.workspaces); 
    const workspaces = data.workspaces || {};                          // if empty then stars with empty object
    workspaces[name] = selectedTabs;      //replaces the data
    await chrome.storage.local.set({
        workspaces: workspaces
    });
    alert("Workspace saved!");
    });  