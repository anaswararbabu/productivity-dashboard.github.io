let editingNoteId = null;
function getNotes() {
    const data = getAppData();
    return data.notes || [];
}
function saveNotes(notes) {
    const data = getAppData();
    data.notes = notes;
    saveAppData(data)
}

document.addEventListener("DOMContentLoaded", () => {
    const addBtn = document.getElementById("addNoteBtn");
    if (addBtn) {
        addBtn.addEventListener("click", addNote);
    }
    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
        searchInput.addEventListener("input", renderNotes)
    }
    const tagFilter = document.getElementById("tagFilter");
    if (tagFilter) {
        tagFilter.addEventListener("change", renderNotes);
    }
    renderNotes();
});
function addNote() {
    const noteTitle = document.getElementById("noteTitle");
    const noteContent = document.getElementById("noteContent");
    const noteTags = document.getElementById("noteTags");

    const title = noteTitle.value.trim();
    const content = noteContent.value.trim();
    const tags = noteTags.value
        .split(",")
        .map(tag => tag.trim())
        .filter(Boolean);

    if (!title || !content) {
        alert("Title and Content are required")
        return;
    }
    const notes = getNotes();


    if (editingNoteId) {
        const index = notes.findIndex(n => n.id === editingNoteId);
        if (index !== -1) {
            notes[index].title = title,
            notes[index].content = content,
            notes[index].tags = tags

        }
        editingNoteId = null;
        document.getElementById("addNoteBtn").textContent = "Add Note";
    } else {
        const newNote = {
            id: Date.now(),
            title,
            content,
            tags,
            createdAt: new Date().toISOString()
        };
        notes.unshift(newNote);
    }

    saveNotes(notes);
    clearForm();
    renderNotes();


}

function deleteNote(id) {
    const notes = getNotes();
    if (!confirm("Delete this note ?"))
        return;
    const updatedNotes = notes.filter(note => note.id !== id);

    saveNotes(updatedNotes);
    renderNotes();
}

function editNote(id) {
    const notes = getNotes();
    const note = notes.find(n => n.id === id);

    if (!note)
        return;

    document.getElementById("noteTitle").value = note.title;
    document.getElementById("noteContent").value = note.content;
    document.getElementById("noteTags").value = note.tags.join(",");

    editingNoteId = id;
    document.getElementById("addNoteBtn").textContent = "Update Note";
    document.getElementById("notePage").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function clearForm() {
    document.getElementById("noteTitle").value = "";
    document.getElementById("noteContent").value = "";
    document.getElementById("noteTags").value = "";
}
function renderNotes() {
    const notes = getNotes();
    const container = document.getElementById("notesList");
    const searchText = document.getElementById("searchInput").value.toLowerCase();
    const selectedTag = document.getElementById("tagFilter").value;
    if (!container)
        return;


    const filteredNotes = notes.filter(note => {
        const titleMatch = note.title.toLowerCase().includes(searchText);
        const contentMatch = note.content.toLowerCase().includes(searchText);
        const tagMatch = note.tags.some(tag => tag.toLowerCase().includes(searchText));

        const searchOk = titleMatch || contentMatch || tagMatch;

        const tagOk = selectedTag === "all" || note.tags.includes(selectedTag);

        return searchOk && tagOk;
    });

    if (!filteredNotes.length) {
        container.innerHTML = "<p>No matching notes found</p>";
        return;
    }
    container.innerHTML = filteredNotes.map(note => `
        <div class="note-card">
         <h3>${note.title}</h3>
         <p>${note.content}</p>
         <small>${note.tags.join(",")}</small>
         <div class = "note-actions">
            <button class="edit-btn" onclick="editNote(${note.id})">Edit</button>
            <button class="delete-btn" onclick="deleteNote(${note.id})">Delete</button>
        </div>
        </div>
    `).join("");
}
