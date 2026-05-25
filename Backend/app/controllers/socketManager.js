import { Server } from "socket.io"


let connections = {}
let messages = {}
let timeOnline = {}    

export const connectToSocket = (server) =>{
    const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN
    const io = new Server(server, {
        cors: {
            origin: FRONTEND_ORIGIN,
            methods: ["GET", "POST"]
        }
    })

    io.on("connection", (socket) => {
        console.log("SOMETHING CONNECTED");
        socket.on("join-call", (path) => {

    if (connections[path] === undefined) {
        connections[path] = []
    }

    // LIMIT ONLY 2 USERS
    if (connections[path].length >= 2) {

        io.to(socket.id).emit("room-full");

        return;
    }

    connections[path].push(socket.id)

    timeOnline[socket.id] = new Date();

    connections[path].forEach((id) => {

        if (id !== socket.id) {

            io.to(id).emit(
                "user-joined",
                socket.id,
                connections[path]
            )

        }

    })

    // SEND OLD MESSAGES
    if (messages[path] !== undefined) {

        for (let i = 0; i < messages[path].length; i++) {

            io.to(socket.id).emit(
                "chat-message",
                messages[path][i]['data'],
                messages[path][i]['sender'],
                messages[path][i]['socket-id-sender']
            )

        }

    }

});


        socket.on("signal", (toId, message)=>{
            io.to(toId).emit("signal", socket.id, message);
        })

        socket.on("chat-message", (data, sender) => {

            const [matchingRoom, found] =
                Object.entries(connections)
                    .reduce(
                        ([room, isFound], [roomKey, roomValue]) => {
                            if (
                                !isFound &&
                                roomValue.includes(socket.id)
                            ) {
                                return [roomKey, true];
                            }
                            return [room, isFound];
                        },
                        ["", false]
                    );

            if (found === true) {
                if (messages[matchingRoom] === undefined) {
                    messages[matchingRoom] = [];
                }
                messages[matchingRoom].push({
                    data: data.message,
                    sender: data.username,
                    "socket-id-sender": socket.id
                });
                console.log(messages);
                
                console.log(
                    "Room",
                    matchingRoom,
                    ": data :",
                    data,
                    "socket-Id-Sender :",
                    socket.id
                );

                // SEND TO ALL USERS IN ROOM
                connections[matchingRoom].forEach((id) => {
                    io.to(id).emit(
                        "chat-message",
                        data,
                        socket.id
                    );
                });
            }
        });

        socket.on("disconnect", () => {
            console.log("A user disconnected");
            var diffTime = Math.abs(timeOnline[socket.id] - new Date())

            var key

            for(const [room, person] of JSON.parse(JSON.stringify(Object.entries(connections)))){
                for (let a = 0; a < person.length; ++a) {
                    if (person[a] === socket.id) {
                        key = room;

                        for (let a = 0; a < connections[key].length; ++a) {
                            io.to(connections[key][a]).emit('user-left', socket.id);
                        }

                        let index = connections[key].indexOf(socket.id)
                        connections[key].splice(index, 1)

                        if (connections[key].length === 0) {
                            delete connections[key];
                            delete messages[key];
                        }
                    }
                }
            }
        });

    });

    return io;  
}