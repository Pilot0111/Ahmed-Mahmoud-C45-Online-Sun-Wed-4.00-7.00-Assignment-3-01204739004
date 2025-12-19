// Assignment 3
// Part1: Core Modules ( 1.5 Grades)
const {
  createReadStream,
  createWriteStream,
  readFileSync,
  writeFileSync,
} = require("fs");
const { resolve } = require("path");
const { pipeline } = require("stream");
const zlib = require("zlib");
const http = require("http");
const port = 3000;

// 1. Use a readable stream to read a file in chunks and log each chunk. (0.5 Grade)
// • Input Example: "./big.txt"
// • Output Example: log each chunk
let readableStream = createReadStream("./big.txt", {
  highWaterMark: 1024,
  encoding: "utf-8",
});
readableStream.on("data", (chunk) => {
  console.log("Answer of question no.1", chunk);
});

//-------------------------------------------------------------------------------------------//

// 2. Use readable and writable streams to copy content from one file to another. (0.5 Grade)
// • Input Example: "./source.txt", "./dest.txt"
// • Output Example: File copied using streams
function copyFile(source, destination) {
  let readableStream2 = createReadStream(resolve(source), {
    highWaterMark: 1024,
    encoding: "utf-8",
  });
  let writableStream = createWriteStream(resolve(destination));

  readableStream2.pipe(writableStream);
  console.log("Answer of question no.2", "File copied using streams");
}
copyFile("./source.txt", "./dest.txt");
//-------------------------------------------------------------------------------------------//

// 3. Create a pipeline that reads a file, compresses it, and writes it to another file. (0.5 Grade)
// • Input Example: "./data.txt", "./data.txt.gz"

function compressFile(source, destination) {
  let readableStream3 = createReadStream(resolve(source), {
    highWaterMark: 1024,
    encoding: "utf-8",
  });
  let writableStream = createWriteStream(resolve(destination));
  pipeline(readableStream3, zlib.createGzip(), writableStream, (err) => {
    if (err) {
      console.log(err);
    }
  });
  console.log("Answer of question no.3", "File compressed using streams");
}
compressFile("./data.txt", "./data.txt.gz");
//-------------------------------------------------------------------------------------------//

// Part2: Simple CRUD Operations Using HTTP ( 5.5 Grades):
// For all the following APIs, you must use the fs module to read and write data from a JSON file (e.g., users.json). Do not store or manage data using arrays (0.5 Grades).
const server = http.createServer((req, res) => {
  console.log(req.method, req.url);
  if (req.method === "GET" && req.url === "/") {
    res.writeHead(200, { "Content-Type": "text/html" });
    res.write(JSON.stringify({ message: "hello world" })); // string
    return res.end();
  }
  // 1.Create an API that adds a new user to your users stored in a JSON file. (ensure that the email of the new user doesn’t exist before) (1 Grade)
  // URL: POST /user
  else if (req.method === "POST" && req.url === "/users") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      let user = JSON.parse(body);
      const users = JSON.parse(readFileSync(resolve("./users.json")));
      const userExist = users.find((u) => u.email === user.email);
      if (userExist) {
        res.writeHead(409, { "Content-Type": "application/json" });
        res.write(JSON.stringify({ message: "Email already exist" })); // string
        return res.end(); // string
      }
      user.id = users.length ? users[users.length - 1].id + 1 : 1;
      users.push({id:user.id,...user});
      writeFileSync(resolve("./users.json"), JSON.stringify(users, null, 2));
      res.writeHead(200, { "Content-Type": "application/json" });
      res.write(JSON.stringify("user added successfully."));
      res.write(JSON.stringify(user));
      return res.end();
    });
  }
// 2.Create an API that updates an existing user's name, age, or email by their ID. The user ID should be retrieved from the URL (1 Grade)
// Note: Remember to update the corresponding values in the JSON file
// URL: PATCH /user/id
  else if (req.method === "PATCH" && req.url.startsWith("/users/")) { 
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      let id = Number(req.url.split("/")[2]);
      let {name, age, email } = JSON.parse(body);
      const users = JSON.parse(readFileSync(resolve("./users.json")));
      const userExist = users.find((u) => {
        if (u.id === id) {
          u.name = name || u.name;
          u.age = age || u.age;
          u.email = email || u.email;
          return u; 
        }
      });

      if (!userExist) {
        res.writeHead(404, { "Content-Type": "application/json" });
        res.write(JSON.stringify({ message: "user not found" })); // string
        return res.end(); // string
      }
      
      writeFileSync(resolve("./users.json"), JSON.stringify(users, null, 2));
      res.writeHead(200, { "Content-Type": "application/json" });
      res.write(JSON.stringify("user updated successfully."));
      res.write('\n');
      res.write(JSON.stringify(userExist)); // string
      return res.end(); // string
    });
  }
// 3.// Create an API that deletes a User by ID. The user id should be retrieved from the URL (1 Grade)
// Note: Remember to delete the user from the file
// URL: DELETE /user/id
  else if (req.method === "DELETE" && req.url.startsWith("/users/")) {
    const id = Number(req.url.split("/")[2]);
    const users = JSON.parse(readFileSync(resolve("./users.json")));
    const userIndex = users.findIndex((u) => u.id === id);
    if (userIndex === -1) {
      res.writeHead(404, { "Content-Type": "application/json" });
      res.write(JSON.stringify({ message: "user not found" })); // string
      return res.end(); // string
    }
    const deletedUser = users.splice(userIndex, 1)[0];
    writeFileSync(resolve("./users.json"), JSON.stringify(users, null, 2));
    res.writeHead(200, { "Content-Type": "application/json" });
    res.write(JSON.stringify("user deleted successfully."));
    res.write('\n');
    res.write(JSON.stringify(deletedUser)); // string
    return res.end(); // string
  }
// 4. Create an API that gets all users from the JSON file. (1 Grade)
// URL: GET /user
  else if (req.method === "GET" && req.url === "/users" || req.url === "/users/") {
    res.writeHead(200, { "Content-Type": "application/json" });
    const users = readFileSync(resolve("./users.json"));
    res.write(users); // string
    return res.end(); // string
  }
// 5.Create an API that gets User by ID. (1 Grade)
// URL: GET /user/:id
// Output:
  else if (req.method === "GET" && req.url.startsWith("/users/")) {
    let id = Number(req.url.split("/")[2]);
    const users = JSON.parse(readFileSync(resolve("./users.json")));
    const userExist = users.find((u) => u.id === id);
    if (!userExist) {
      res.writeHead(404, { "Content-Type": "application/json" });
      res.write(JSON.stringify({ message: "user not found" })); // string
      return res.end(); // string
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    res.write(JSON.stringify(userExist)); // string
    return res.end(); // string
  } else {
    res.write(JSON.stringify({ message: "404 page not found" })); // string

    return res.end(`\n${req.method} ${req.url}`); // string
  }
});
server.listen(port, () => {
  console.log(`server is running on port ${port}`);
});
server.on("close", () => {
  console.log("server is close");
  writeFileSync(resolve("./log.txt"), `\nserver is close at ${new Date()}`, {
    flag: "a",
  });
});
server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.log("port already in use");
    server.close();
  } else {
    console.log(error);
  }
});
//-------------------------------------------------------------------------------------------//

// Assignment 3
// Part3: Node Internals (3 Grades):

// 1. What is the Node.js Event Loop? (0.5 Grade)
// Node.js uses the Event Loop to handle asynchronous operations.
//-------------------------------------------------------------------------------------------//
// 2.What is Libuv and What Role Does It Play in Node.js? (0.5 Grade)
// Libuv is a library that provides a high-performance event loop for Node.js.
//-------------------------------------------------------------------------------------------//
// 3.How Does Node.js Handle Asynchronous Operations Under the Hood? (0.5 Grade)
// Node.js uses the Event Loop to handle asynchronous operations.
//-------------------------------------------------------------------------------------------//
// 4.What is the Difference Between the Call Stack, Event Queue, and Event Loop in Node.js? (0.5 Grade)
// The Call Stack is where the code is executed.
// The Event Queue is where the code is queued.
// The Event Loop is where the code is executed.
//-------------------------------------------------------------------------------------------//
// 5.What is the Node.js Thread Pool and How to Set the Thread Pool Size? (0.5 Grade)
// The Node.js thread pool is a pool of worker threads that are used to execute tasks in parallel.
// To set the thread pool size, you can use the NODE_OPTIONS environment variable.
//-------------------------------------------------------------------------------------------//
// 6.How Does Node.js Handle Blocking and Non-Blocking Code Execution? (0.5 Grade)
// Node.js uses the Event Loop to handle blocking and non-blocking code execution.
//-------------------------------------------------------------------------------------------//



// important Notes about postman
// 1.Name the endpoint with a meaningful name like 'Add User', not dummy names.
// 2.Save your changes on each request( ctrl+s ).
// 3.Include the Postman collection link (export your Postman collection ) in the email with your assignment link