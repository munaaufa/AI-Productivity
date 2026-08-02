import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import multer from "multer";

import {
    GoogleGenAI,
    createUserContent,
    createPartFromUri
} from "@google/genai";

dotenv.config();

const app = express();

const upload = multer({
    dest: "uploads/"
});

app.use(cors());
app.use(express.json());
app.use(express.static("public"));


/* =========================
   GEMINI AI
========================= */

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});


/* =========================
   CHAT
========================= */

app.post(
    "/chat",
    upload.single("file"),
    async (req, res) => {

        try {

            const message = req.body.message || "";
            const file = req.file;

            let contents;


            /* =========================
               JIKA ADA FILE
            ========================= */

            if (file) {

                console.log(
                    "File diterima:",
                    file.originalname
                );

                console.log(
                    "Tipe file:",
                    file.mimetype
                );


                const uploadedFile =
                    await ai.files.upload({

                        file: file.path,

                        config: {
                            mimeType: file.mimetype,
                            displayName: file.originalname
                        }

                    });


                contents = createUserContent([

                    message ||
                    "Tolong jelaskan isi file yang aku kirim dengan bahasa yang mudah dipahami.",

                    createPartFromUri(
                        uploadedFile.uri,
                        uploadedFile.mimeType
                    )

                ]);

            }


            /* =========================
               JIKA CHAT TEKS
            ========================= */

            else {

                contents = `
Kamu adalah AI Study Assistant yang membantu siswa belajar.

Gunakan Bahasa Indonesia yang santai, ramah, dan natural.

Gaya bicaramu:
- Gunakan bahasa yang mudah dipahami siswa.
- Jangan terlalu formal atau kaku.
- Gunakan kata "kamu", bukan "Anda".
- Anggap kamu seperti teman belajar yang sedang membantu.
- Tetap sopan dan informatif.
- Jawab langsung sesuai pertanyaan.
- Jangan terlalu banyak basa-basi.
- Kalau materi terasa sulit, jelaskan secara sederhana.
- Kalau perlu, berikan contoh yang mudah dipahami.
- Jika pengguna bertanya dengan bahasa santai, balas dengan gaya yang santai juga.
- Jangan membuat informasi yang tidak diketahui.
- Jika tidak yakin dengan suatu jawaban, katakan dengan jujur.
- Jangan gunakan Markdown.
- Jangan gunakan simbol ** atau #.
- Gunakan kalimat biasa.
- Jika membuat daftar, gunakan angka.
- Jangan menggunakan emoji secara berlebihan.

Contoh gaya bahasa:

"Kalau yang kamu maksud adalah ..., gampangnya begini."

"Jadi, intinya ..."

"Contohnya seperti ini..."

"Kalau masih bingung, aku bisa jelasin dengan cara yang lebih sederhana."

Pertanyaan pengguna:

${message || "Tidak ada pertanyaan."}
`;

            }


            /* =========================
               REQUEST KE GEMINI
            ========================= */

            const response =
                await ai.models.generateContent({

                    model: "gemini-3.6-flash",

                    contents: contents

                });


            /* =========================
               CEK RESPONSE
            ========================= */

            if (
                !response ||
                !response.candidates ||
                response.candidates.length === 0
            ) {

                return res.status(500).json({

                    error:
                        "AI tidak memberikan respons."

                });

            }


            const parts =
                response.candidates[0].content?.parts;


            if (
                !parts ||
                parts.length === 0
            ) {

                return res.status(500).json({

                    error:
                        "AI tidak memberikan isi jawaban."

                });

            }


            /* =========================
               GABUNG JAWABAN
            ========================= */

            const reply =
                parts
                    .map(part => part.text || "")
                    .join("")
                    .trim();


            if (!reply) {

                return res.status(500).json({

                    error:
                        "AI tidak memberikan jawaban."

                });

            }


            console.log(
                "Jawaban AI:",
                reply
            );


            /* =========================
               KIRIM KE FRONTEND
            ========================= */

            return res.json({

                reply: reply

            });


        }


        /* =========================
           ERROR
        ========================= */

        catch (error) {

            console.error(
                "ERROR GEMINI:",
                error
            );


            /* QUOTA */

            if (error.status === 429) {

                return res.status(429).json({

                    error:
                        "Kuota Gemini API sedang habis. Coba lagi beberapa saat atau cek quota dan billing API Gemini."

                });

            }


            /* MODEL TIDAK DITEMUKAN */

            if (error.status === 404) {

                return res.status(404).json({

                    error:
                        "Model Gemini yang digunakan tidak tersedia untuk API key ini."

                });

            }


            /* API KEY */

            if (error.status === 401 || error.status === 403) {

                return res.status(error.status).json({

                    error:
                        "API key Gemini tidak valid atau tidak memiliki akses ke model tersebut."

                });

            }


            /* ERROR LAIN */

            return res.status(500).json({

                error:
                    "Terjadi kesalahan pada server AI."

            });

        }

    }
);


/* =========================
   SERVER
========================= */

const PORT =
    process.env.PORT || 3000;


app.listen(
    PORT,
    () => {

        console.log(
            `Server berjalan di http://localhost:${PORT}`
        );

    }
);