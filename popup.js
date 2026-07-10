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
    
    const filteredTab=filter(tabs);

    render(filteredTab);
}

function filter(tabs){
     
    const searchText = search.value.toLowerCase();
    //for all filtered tab
    const filteredTabs=tabs.filter( tab => tab.title.toLowerCase().includes(searchText) );
    return filteredTabs;
}

function render(tabs){

    for (const tab of tabs) {
    createTabElement(tab);
    }

}

function createTabElement(tab){
    
    const li = document.createElement("li");
    const title = document.createElement("span");
    title.textContent = tab.title;
    title.style.cursor = "pointer";
    title.addEventListener("click", async () => {
        await chrome.tabs.update(tab.id, {
            active: true
        });
    });

    const closeBtn = document.createElement("button");
    closeBtn.textContent = "X";
    closeBtn.addEventListener("click", async () => {
       await chrome.tabs.remove(tab.id);
       loadTabs(); 
    });
     
    li.appendChild(title);
    li.appendChild(closeBtn);
   
    result.appendChild(li);
}