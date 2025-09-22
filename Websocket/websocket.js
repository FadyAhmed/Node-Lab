/*
    (Streams Websoket Example)
    this script is to create a small server that:
    create an initial large file and read it as stream
    sendding it to response

    Run: 
    node websocket.js
    on postman: http://localhost:3000 
*/

const express = require("express");
const fs = require("fs");
const WebSocket = require("ws");
const http = require("http");
const path = require("path")
const app = express();

const filename = path.join(__dirname ,"large-file.txt");
// create a dummy file
const createFile = () => {
  // check if file already exists
  if (fs.existsSync(filename)) {
    console.log("file already exists");
  } else {
    // if not create it
    const writableStream = fs.createWriteStream(filename);
    for (let i = 0; i < 1e6; i++) {
      writableStream.write(`This is line ${i}\n`);
    }
    writableStream.end();
  }
};

createFile();

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });
wss.on("connection", (ws) => {
  const readableStream = fs.createReadStream(filename, { encoding: "utf-8" });

  readableStream.on("data", (chunk) => {
    if (ws.readyState == WebSocket.OPEN) {
      ws.send(chunk);
    }
  });

  // Handle errors in the readable stream
  readableStream.on("error", (err) => {
    console.error("An error occurred during file streaming:", err);
    if (ws.readyState === WebSocket.OPEN) {
      ws.send("Server Error: Failed to stream the file.");
      ws.close();
    }
  });

  // Handle client disconnects
  ws.on("close", () => {
    console.log("Client disconnected.");
    // Cleanup the stream if the client disconnects prematurely
    readableStream.destroy();
  });
});

server.listen(3000, () => console.log("Started"));
