const button = document.getElementById("getTab");
const result = document.getElementById("result");
const search = document.getElementById("search");
let selectedTabs = [];
const mainContent = document.getElementById("mainContent");
const saveWorkspaceBtn = document.getElementById("saveWorkspaceBtn");
const workspaceMenu = document.getElementById("workspaceMenu");

button.addEventListener("click", loadTabs);
search.addEventListener("input", loadTabs);   // registered ONCE (was inside filterTabs, so it piled up)

loadTabs();   // load tabs automatically as soon as the popup opens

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
    checkbox.checked = selectedTabs.some(t => t.id === tab.id);   // remember selection after re-render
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
    return tabs.sort((a, b) => {
        // pinned tabs first
        if (a.pinned !== b.pinned) {
            return a.pinned ? -1 : 1;
        }
        // then alphabetical within each group
        return a.title.localeCompare(b.title);
    });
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
    if (selectedTabs.length === 0) {
        alert("Please select at least one tab.");
        return;
    }
    const data = await chrome.storage.local.get("workspaces");          // Read existing workspaces from Chrome Storage
    const workspaces = data.workspaces || {};                          // if empty then stars with empty object
    workspaces[name] = selectedTabs;      //replaces the data
    await chrome.storage.local.set({
        workspaces: workspaces
    });
    alert("Workspace saved!");
    workspaceName.value = "";
});  

saveWorkspaceBtn.addEventListener("click", async () => {
    const isHidden = workspaceMenu.classList.contains("hidden");
    if (isHidden) {
        positionWorkspaceMenu();
        await loadWorkspaceMenu();
    }
    workspaceMenu.classList.toggle("hidden");                           // on clicking makes the box visible
});

// css part
function positionWorkspaceMenu() {
    const rect = mainContent.getBoundingClientRect();
    workspaceMenu.style.top = `${rect.top}px`;
    workspaceMenu.style.left = `${rect.left}px`;
    workspaceMenu.style.width = `${rect.width}px`;
    workspaceMenu.style.height = `${rect.height}px`;
}

async function loadWorkspaceMenu() {
    workspaceMenu.innerHTML = "";
    const data = await chrome.storage.local.get("workspaces");              // Read from Chrome Storage
    const workspaces = data.workspaces || {};

    // new workspace btn
    const newWorkspace = document.createElement("div");
    newWorkspace.textContent = "+ New Workspace";
    newWorkspace.className = "workspace-item";
    newWorkspace.addEventListener("click", () => {
    console.log("Create new workspace");
    });
    workspaceMenu.appendChild(newWorkspace);


     // existing workspaces
    for (const name in workspaces) {
    workspaceMenu.appendChild(createWorkspaceItem(name, workspaces[name] || []));
    }
}

// for workspace items
function createWorkspaceItem(name, tabs) {
    const item = document.createElement("div");
    item.className = "workspace-item";
 
    // ---- row: name + action buttons ----
    const row = document.createElement("div");
    row.className = "workspace-row";
 
    const label = document.createElement("span");
    label.className = "workspace-name";
    label.textContent = name;
    label.title = "Click to see tabs in this workspace";
 
    const actions = document.createElement("div");
    actions.className = "workspace-actions";
 
    const openBtn = document.createElement("button");
    openBtn.textContent = "Open All";
    openBtn.title = "Open every tab in this workspace";
    openBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        restoreWorkspace(name);
    });
 
    const addBtn = document.createElement("button");
    addBtn.textContent = "Add";
    addBtn.title = "Add selected tabs to this workspace";
    addBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        addTabsToWorkspace(name);
    });
 
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.className = "ws-delete";
    deleteBtn.title = "Delete this whole workspace";
    deleteBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        deleteWorkspace(name);
    });
 
    actions.appendChild(openBtn);
    actions.appendChild(addBtn);
    actions.appendChild(deleteBtn);
 
    row.appendChild(label);
    row.appendChild(actions);
 
    // ---- nested sublist: tabs saved in this workspace ----
    const tabList = document.createElement("div");
    tabList.className = "workspace-tabs hidden";
    renderWorkspaceTabs(tabList, name, tabs);
 
    // clicking the row (not a button) toggles the sublist
    row.addEventListener("click", () => {
        tabList.classList.toggle("hidden");
    });
 
    item.appendChild(row);
    item.appendChild(tabList);
    return item;
}

// used in workspace itmes
function renderWorkspaceTabs(container, workspaceName, tabs) {
    container.innerHTML = "";
 
    if (tabs.length === 0) {
        const empty = document.createElement("div");
        empty.className = "workspace-empty";
        empty.textContent = "No tabs saved.";
        container.appendChild(empty);
        return;
    }
 
    tabs.forEach((tab, index) => {
        const tabRow = document.createElement("div");
        tabRow.className = "workspace-tab-row";
 
        const icon = document.createElement("img");
        icon.src = tab.favIconUrl || "";
        icon.width = 14;
        icon.height = 14;
 
        const title = document.createElement("span");
        title.textContent = tab.title || tab.url;
        title.title = tab.url;                       // hover to see the full URL
        title.style.cursor = "pointer";
        title.addEventListener("click", () => {      // click a saved tab to open just that one
            chrome.tabs.create({ url: tab.url });
        });

        const copyBtn = document.createElement("button");
        copyBtn.textContent = "Copy";
        copyBtn.title = "Copy this tab's URL";
        copyBtn.addEventListener("click", async (e) => {
            e.stopPropagation();
            await navigator.clipboard.writeText(tab.url);
            copyBtn.textContent = "Copied!";
            setTimeout(() => { copyBtn.textContent = "Copy"; }, 1200);
        });

        const removeBtn = document.createElement("button");
        removeBtn.textContent = "X";
        removeBtn.title = "Remove this tab from the workspace";
        removeBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            removeTabFromWorkspace(workspaceName, index);
        });
 
        tabRow.appendChild(icon);
        tabRow.appendChild(title);
        tabRow.appendChild(copyBtn);
        tabRow.appendChild(removeBtn);
        container.appendChild(tabRow);
    });
}
 
// Opens every tab saved in a workspace
async function restoreWorkspace(name) {
    const data = await chrome.storage.local.get("workspaces");
    const workspaces = data.workspaces || {};
    const tabs = workspaces[name] || [];
 
    if (tabs.length === 0) {
        alert("This workspace has no saved tabs.");
        return;
    }
 
    // active:false keeps the popup open. Previously the first new tab took focus,
    // the popup closed, and the loop was killed before opening the rest.
    for (const tab of tabs) {
        await chrome.tabs.create({ url: tab.url, pinned: tab.pinned || false, active: false });
    }
}
 
// Adds the currently selected tabs into an existing workspace
async function addTabsToWorkspace(workspaceName) {
    if (selectedTabs.length === 0) {
        alert("No tabs selected to add.");
        return;
    }
 
    const data = await chrome.storage.local.get("workspaces");
    const workspaces = data.workspaces || {};
    const existing = workspaces[workspaceName] || [];
    workspaces[workspaceName] = [...existing, ...selectedTabs];
    await chrome.storage.local.set({ workspaces: workspaces });
 
    alert(`Added ${selectedTabs.length} tab(s) to "${workspaceName}".`);
    await loadWorkspaceMenu(); // refresh so the sublist reflects the new tabs
}

// Removes a single tab (by its index in the saved array) from a workspace
async function removeTabFromWorkspace(workspaceName, index) {
    const data = await chrome.storage.local.get("workspaces");
    const workspaces = data.workspaces || {};
    const tabs = workspaces[workspaceName] || [];
 
    tabs.splice(index, 1);
    workspaces[workspaceName] = tabs;
    await chrome.storage.local.set({ workspaces: workspaces });
 
    await loadWorkspaceMenu(); // refresh the whole menu to keep indices in sync
}
 
// Deletes an entire workspace
async function deleteWorkspace(name) {
    const confirmed = confirm(`Delete workspace "${name}"? This cannot be undone.`);
    if (!confirmed) return;
 
    const data = await chrome.storage.local.get("workspaces");
    const workspaces = data.workspaces || {};
    delete workspaces[name];
    await chrome.storage.local.set({ workspaces: workspaces });
 
    await loadWorkspaceMenu();
}