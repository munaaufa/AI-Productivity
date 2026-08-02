const chatBox = document.getElementById("chatBox");
const messageInput = document.getElementById("message");

const fileInput = document.getElementById("fileInput");
const imageInput = document.getElementById("imageInput");
const audioInput = document.getElementById("audioInput");

// ================= TAMBAH PESAN =================

function addMessage(text, sender) {

    const wrapper = document.createElement("div");
    wrapper.className = "message";

    const bubble = document.createElement("div");

    if (sender === "user") {
        bubble.className = "user";
    } else {
        bubble.className = "bot";
    }

    // Tampilkan pesan tanpa waktu dan tanpa avatar
    bubble.innerHTML = marked.parse(text || "");

    wrapper.appendChild(bubble);

    chatBox.appendChild(wrapper);

    chatBox.scrollTop = chatBox.scrollHeight;
}


// ================= TYPING =================

function showTyping() {

    const div = document.createElement("div");

    div.className = "message";
    div.id = "typing";

    div.innerHTML = `
        <div class="bot">
            <div class="typing">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </div>
    `;

    chatBox.appendChild(div);

    chatBox.scrollTop = chatBox.scrollHeight;
}


function removeTyping() {

    const typing = document.getElementById("typing");

    if (typing) {
        typing.remove();
    }

}


// ================= KIRIM PESAN =================

async function sendMessage() {

    const message = messageInput.value.trim();

    // Jangan kirim jika tidak ada pesan dan tidak ada file
    if (
        !message &&
        fileInput.files.length === 0 &&
        imageInput.files.length === 0 &&
        audioInput.files.length === 0
    ) {
        return;
    }

    const formData = new FormData();

    formData.append("message", message);

    // ================= FILE =================

    if (fileInput.files.length > 0) {

        formData.append(
            "file",
            fileInput.files[0]
        );

    }

    // ================= GAMBAR =================

    else if (imageInput.files.length > 0) {

        formData.append(
            "file",
            imageInput.files[0]
        );

    }

    // ================= AUDIO =================

    else if (audioInput.files.length > 0) {

        formData.append(
            "file",
            audioInput.files[0]
        );

    }


    // ================= PESAN USER =================

    if (message) {

        addMessage(
            message,
            "user"
        );

    }

    messageInput.value = "";

    showTyping();


    // ================= REQUEST SERVER =================

    try {

        const response = await fetch(
            "http://localhost:3000/chat",
            {
                method: "POST",
                body: formData
            }
        );

        const data = await response.json();

        removeTyping();


        // ================= ERROR SERVER =================

        if (!response.ok) {

            addMessage(
                "❌ " +
                (
                    data.error ||
                    "Terjadi kesalahan pada server AI."
                ),
                "bot"
            );

        }

        // ================= JAWABAN AI =================

        else {

            addMessage(
                data.reply ||
                "AI tidak memberikan jawaban.",
                "bot"
            );

        }


        // ================= RESET FILE =================

        fileInput.value = "";
        imageInput.value = "";
        audioInput.value = "";


    } catch (error) {

        removeTyping();

        addMessage(
            "❌ Tidak dapat terhubung ke server AI.",
            "bot"
        );

        console.error(
            "Error:",
            error
        );

    }

}


// ================= ENTER =================

messageInput.addEventListener(
    "keydown",
    function (e) {

        if (
            e.key === "Enter" &&
            !e.shiftKey
        ) {

            e.preventDefault();

            sendMessage();

        }

    }
);


// ================= PILIH FILE =================

fileInput.addEventListener(
    "change",
    () => {

        if (fileInput.files.length > 0) {

            addMessage(
                `📄 Dokumen dipilih: ${fileInput.files[0].name}`,
                "user"
            );

        }

    }
);


// ================= PILIH GAMBAR =================

imageInput.addEventListener(
    "change",
    () => {

        if (imageInput.files.length > 0) {

            addMessage(
                `🖼️ Gambar dipilih: ${imageInput.files[0].name}`,
                "user"
            );

        }

    }
);


// ================= PILIH AUDIO =================

audioInput.addEventListener(
    "change",
    () => {

        if (audioInput.files.length > 0) {

            addMessage(
                `🎵 Audio dipilih: ${audioInput.files[0].name}`,
                "user"
            );

        }

    }
);


// ================= MENU UPLOAD =================

const uploadBtn =
    document.getElementById("uploadBtn");

const uploadOptions =
    document.getElementById("uploadOptions");


uploadBtn.onclick = () => {

    uploadOptions.classList.toggle("show");

};


document.addEventListener(
    "click",
    (e) => {

        if (
            !e.target.closest(".upload-menu")
        ) {

            uploadOptions.classList.remove("show");

        }

    }
);