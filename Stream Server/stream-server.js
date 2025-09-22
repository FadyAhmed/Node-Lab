/*
    (Streams Example)
    this script is to create a small server that:
    create an initial large file and read it as stream
    sendding it to response

    Run: 
    node stream-server.js
    on cmd or chrome: curl http://localhost:3000 
*/

const express = require('express');
const fs = require('fs');
const app = express();

const filename = 'large-file.txt';
// create a dummy file
const createFile = () => {
    // check if file already exists
    if(fs.existsSync(filename)) {
        console.log("file already exists");
    } else {
        // if not create it
        const writableStream = fs.createWriteStream(filename);
        for(let i = 0; i < 1e6; i++) {
            writableStream.write(`This is line ${i}\n`);
        }
        writableStream.end();
    }
}

createFile();

// pipe file to response
app.get("/", (req, res, next) => {
    res.status(200);
    const readableStream = fs.createReadStream(filename);
    readableStream.pipe(res);
})

app.listen(3000, () => console.log("Started"));