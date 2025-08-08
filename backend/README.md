## Please note that there are two separate ReadMe files for backend and frontend

## Folder Structure
├── backend/
│   ├── controllers/
│   ├── db/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── .env
│   └── app.js

## Requirements

Node.js (v18.18 onwards)

PostgreSQL DB (local)

Ollama  (running locally)

## Pgsql Database 

Set up pg server username and password
refer .env file for database name
Run the migration queries in postgres pgadmin in the query tab to create the tables

## Ollama cmds

OLLAMA_HOST=127.0.0.1:11435 ollama serve
ollama pull gemma


## Error
[HP@DESKTOP-GP758KO MINGW64 ~/Desktop/Ollama_Chat_App
$ ollama pull gemma:1b
pulling manifest
Error: pull model manifest: file does not exist]

gemma:1b model installed ( I have encountered above error while gemma:1b pull, Hence I have used the default gemma pull (model gemma:2b))


